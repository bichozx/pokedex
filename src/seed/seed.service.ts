import { PokeRespon } from './interface/poke.response.interface';

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Pokemon } from '../pokemon/entities/pokemon.entity';
import { Model } from 'mongoose';
import { AxiosAdapter } from '../common/interfaces/axios.adapter';

@Injectable()
export class SeedService {
  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<Pokemon>,
    private readonly http: AxiosAdapter,
  ) {}

  async executeSeed() {
    const data = await this.http.get<PokeRespon>(
      'https://pokeapi.co/api/v2/pokemon?limit=650',
    );

    const batchSize = 50;
    const pokemonList: any[] = [];

    data.results.forEach(({ name, url }) => {
      const segment = url.split('/');
      const no: number = +segment[segment.length - 2];
      pokemonList.push({ name, no });
    });

    // Insertar por lotes
    for (let i = 0; i < pokemonList.length; i += batchSize) {
      const batch = pokemonList.slice(i, i + batchSize);
      await Promise.all(
        batch.map((pokemon) => this.pokemonModel.create(pokemon)),
      );
      console.log(
        `Insertados ${Math.min(i + batchSize, pokemonList.length)}/${pokemonList.length}`,
      );
    }

    return {
      message: `${pokemonList.length} pokémons insertados correctamente`,
    };
  }
}
