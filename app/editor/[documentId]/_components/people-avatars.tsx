"use client";

import { useState } from "react";
import { Dialog } from "@/app/_components/ui/dialog";
import { animalFor } from "../_helpers/animals";
import type { PresencePerson } from "../_hooks/usePresence";

const MAX_VISIBLE_MOBILE = 1;
const MAX_VISIBLE = 3;

function personLabel(person: PresencePerson) {
  const { name } = animalFor(person.animal);
  return person.isYou ? `${name} (you)` : name;
}

function Avatar({ person }: { person: PresencePerson }) {
  const { Icon } = animalFor(person.animal);
  return (
    <span
      title={personLabel(person)}
      className={`flex size-7 shrink-0 items-center justify-center rounded-full ${
        person.isYou ? "ring-2 ring-black ring-offset-2" : ""
      }`}
      style={{ backgroundColor: person.color }}
    >
      <Icon size={13} aria-hidden color="white" />
    </span>
  );
}

function MoreButton({ count, onClick, className }: { count: number; onClick: () => void; className: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Show all people (${count} more)`}
      title="Show everyone"
      className={`size-8 shrink-0 cursor-pointer items-center justify-center border border-black bg-white text-xs font-bold text-black transition-colors hover:bg-black hover:text-white ${className}`}
    >
      +{count}
    </button>
  );
}

export function PeopleAvatars({ people }: { people: PresencePerson[] }) {
  const [isListOpen, setIsListOpen] = useState(false);
  if (people.length === 0) return null;

  const openList = () => setIsListOpen(true);
  const hiddenOnMobile = people.length - MAX_VISIBLE_MOBILE;
  const hidden = people.length - MAX_VISIBLE;

  return (
    <>
      <div className="flex shrink-0 items-center gap-1" aria-label={`${people.length} people in this notebook`}>
        {people.slice(0, MAX_VISIBLE).map((person, index) => (
          <span
            key={person.clientId}
            className={`${index < MAX_VISIBLE_MOBILE ? "flex" : "hidden sm:flex"} ${person.isYou ? "mr-1.5" : ""}`}
          >
            <Avatar person={person} />
          </span>
        ))}
        {hiddenOnMobile > 0 && <MoreButton count={hiddenOnMobile} onClick={openList} className="flex sm:hidden" />}
        {hidden > 0 && <MoreButton count={hidden} onClick={openList} className="hidden sm:flex" />}
      </div>

      <Dialog
        open={isListOpen}
        onClose={() => setIsListOpen(false)}
        title="People in this notebook"
        description={`${people.length} ${people.length === 1 ? "person has" : "people have"} this notebook open.`}
      >
        <ul className="-mx-2 max-h-80 overflow-y-auto">
          {people.map((person) => (
            <li key={person.clientId} className="flex items-center gap-3 px-2 py-2">
              <Avatar person={person} />
              <span className="font-semibold">{animalFor(person.animal).name}</span>
              {person.isYou && <span className="text-sm text-gray-600">You</span>}
            </li>
          ))}
        </ul>
      </Dialog>
    </>
  );
}
