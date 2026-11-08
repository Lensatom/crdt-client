import type { IconType } from "react-icons";
import {
  LuBird, LuCat, LuDog, LuFish, LuRabbit, LuRat, LuSnail, LuSquirrel, LuTurtle,
} from "react-icons/lu";
import { TbButterfly, TbDeer, TbPig } from "react-icons/tb";

const STORAGE_KEY = "crdt-animal";

export const ANIMALS: Record<string, { name: string; Icon: IconType }> = {
  cat: { name: "Cat", Icon: LuCat },
  dog: { name: "Dog", Icon: LuDog },
  rabbit: { name: "Rabbit", Icon: LuRabbit },
  bird: { name: "Bird", Icon: LuBird },
  fish: { name: "Fish", Icon: LuFish },
  turtle: { name: "Turtle", Icon: LuTurtle },
  squirrel: { name: "Squirrel", Icon: LuSquirrel },
  snail: { name: "Snail", Icon: LuSnail },
  mouse: { name: "Mouse", Icon: LuRat },
  pig: { name: "Pig", Icon: TbPig },
  deer: { name: "Deer", Icon: TbDeer },
  butterfly: { name: "Butterfly", Icon: TbButterfly },
};

export function animalFor(id: string) {
  return ANIMALS[id] ?? ANIMALS.cat;
}

export function getAnimal(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved in ANIMALS) return saved;
  } catch {}

  const ids = Object.keys(ANIMALS);
  const animal = ids[Math.floor(Math.random() * ids.length)];
  try {
    localStorage.setItem(STORAGE_KEY, animal);
  } catch {}
  return animal;
}
