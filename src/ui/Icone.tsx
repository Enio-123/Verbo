import React from 'react';
import {
  Cat, Flower, Atom, CupSoda, TrainFront, Hand, Ear, Bridge, Cake, Bug, Utensils, House, Banana, Lamp, Newspaper,
  CarTaxiFront, Camera, Soup, Guitar, Umbrella, Bus, Milk, Book, School, Leaf, Coffee, Tent, Stethoscope, Car, Key,
  Landmark, Fish, Cheese, Users, Apple, TreePine, Moon, Sun, GraduationCap, Mail, Pencil, Pen, Smartphone, BookOpen,
  Briefcase, Headphones, Music, Droplet, Croissant, Beef, Egg, Salad, Trees, Store, Hospital, Library, Film, Tv,
  Volleyball, Clock, Banknote, Dog, Lightbulb, Pill, Eye, Ticket, Palette, Dumbbell,
} from 'lucide-react-native';
import { cor } from '../theme';

const mapa: Record<string, any> = {
  gato: Cat, flor: Flower, atomo: Atom, suco: CupSoda, metro: TrainFront, mao: Hand, orelha: Ear, ponte: Bridge,
  bolo: Cake, inseto: Bug, restaurante: Utensils, casa: House, banana: Banana, lampada: Lightbulb, jornal: Newspaper,
  taxi: CarTaxiFront, foto: Camera, sopa: Soup, violao: Guitar, guardachuva: Umbrella, onibus: Bus, leite: Milk,
  livro: Book, escola: School, cha: Leaf, xicara: Coffee, circo: Tent, medico: Stethoscope, carro: Car, chave: Key,
  museu: Landmark, peixe: Fish, queijo: Cheese, familia: Users, maca: Apple, pinheiro: TreePine, noite: Moon, dia: Sun,
  estudante: GraduationCap, carta: Mail, lapis: Pencil, caneta: Pen, telefone: Smartphone, livroaberto: BookOpen,
  trabalho: Briefcase, fones: Headphones, musica: Music, agua: Droplet, pao: Croissant, carne: Beef, ovo: Egg,
  salada: Salad, parque: Trees, loja: Store, hospital: Hospital, biblioteca: Library, filme: Film, tv: Tv, bola: Volleyball,
  relogio: Clock, dinheiro: Banknote, cachorro: Dog, remedio: Pill, olho: Eye, bilhete: Ticket, desenho: Palette,
  esporte: Dumbbell,
};

export function Ilustracao({ nome, tam = 56, cor: c = cor.ambar }: { nome?: string; tam?: number; cor?: string }) {
  const I = nome ? mapa[nome] : null;
  if (!I) return null;
  return <I size={tam} color={c} strokeWidth={1.6} />;
}
export const temIlustracao = (n?: string) => !!(n && mapa[n]);
