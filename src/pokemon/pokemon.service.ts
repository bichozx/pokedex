import { CreatePokemonDto } from './dto/create-pokemon.dto';
import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { isValidObjectId, Model } from 'mongoose';
import { Pokemon } from './entities/pokemon.entity';
import { InjectModel } from '@nestjs/mongoose';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { PaginationDto } from './dto/pagination.dto';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PokemonService {
  private defaultLimit: number;
  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<Pokemon>,
    private readonly configService: ConfigService,
  ) {
    this.defaultLimit = this.configService.get<number>('defaultLimit') ?? 7;
  }

  async create(createPokemonDto: CreatePokemonDto) {
    try {
      const pokemon = await this.pokemonModel.create(createPokemonDto);
      return pokemon;
    } catch (error) {
      this.handleExceptions(error);
    }
  }

  findAll(paginationDto: PaginationDto) {
    const { limit = this.defaultLimit, offset = 0 } = paginationDto ?? {};
    return this.pokemonModel
      .find()
      .limit(limit || this.defaultLimit)
      .skip(offset)
      .sort({ no: 1 });
  }

  async findOne(term: number) {
    let pokemon: Pokemon | null = null;

    if (!isNaN(+term)) {
      pokemon = await this.pokemonModel.findOne({ no: term });
    }

    //MongooID
    if (isValidObjectId(term)) {
      pokemon = await this.pokemonModel.findById(term);
    }

    //Name pokemon
    if (!pokemon) {
      pokemon = await this.pokemonModel.findOne({
        name: term.toString(),
      });
    }

    if (!pokemon) {
      throw new NotFoundException(`Pokemon not found ${term}`);
    }

    return pokemon;
  }

  async update(term: number, updatePokemonDto: UpdatePokemonDto) {
    const pokemon = await this.findOne(term);

    try {
      const updatePokemon = await this.pokemonModel.findByIdAndUpdate(
        pokemon._id,
        updatePokemonDto,
        { new: true },
      );
      return updatePokemon;
    } catch (error) {
      this.handleExceptions(error);
    }
  }

  async remove(id: string) {
    //const deletedPokemon = await this.pokemonModel.findByIdAndDelete(id);
    const { deletedCount } = await this.pokemonModel.deleteOne({ _id: id });
    if (deletedCount === 0) {
      throw new BadRequestException(`Pokemon with id "${id}" not found`);
    }
    return;
  }

  private handleExceptions(error: any) {
    if (error instanceof Error && 'code' in error && error.code === 11000) {
      throw new BadRequestException(
        `Pokemon exists in db ${JSON.stringify('keyValue' in error ? error.keyValue : {})}`,
      );
    }
    console.error(error);
    throw new InternalServerErrorException(
      `Can't update Pokemon - Check server logs`,
    );
  }
}
