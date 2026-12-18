"use client";

import React, { useState } from "react";
import { Users, Utensils, Search } from "lucide-react";

interface TableGroup {
  id: number;
  name: string;
  guests: string[];
}

const TABLES_PHILADELPHIE: TableGroup[] = [
  {
    id: 1,
    name: "TABLE 1 — ÉGLISE HERVÉ",
    guests: [
      "COUPLE BASWA",
      "COUPLE MERLIN",
      "COUPLE MOGBETI",
      "COUPLE MATHIEU BANZA",
      "COUPLE BAKI ET MOKE",
    ],
  },
  {
    id: 2,
    name: "TABLE 2 — SERVITEURS ÉGLISE HERVÉ",
    guests: [
      "Couple Yakalu",
      "COUPLE ALIDOR KISIMBA",
      "COUPLE ANCIEN HENOCK",
      "COUPLE GUY MUSWIL",
      "LOUIS KYALWE",
    ],
  },
  {
    id: 3,
    name: "TABLE 3 — PARENTS DE HERVÉ",
    guests: [
      "COUPLE TSHISOLA",
      "COUPLE KASHITA EDDY",
      "COUPLE KOJI",
      "SINGLETON MAMY CECILE",
      "COUPLE MUSKAT",
    ],
  },
  {
    id: 4,
    name: "TABLE 4 — FAMILLE DE PAPA ANTOINE",
    guests: [
      "Couple Tshisola et Assy",
      "Couple Franck Tshimuna",
      "COUPLE YOZE",
      "COUPLE KAUMBA",
      "COUPLE CHRISTINE VOISINE",
    ],
  },
  {
    id: 5,
    name: "TABLE 5 — AMIS DE PAPA ANTOINE",
    guests: [
      "Couple Venance Tabala",
      "Couple Modeste Mpinga",
      "COUPLE BOBO KYEZI",
      "Couple Cedrick Ngossa",
      "COUPLE KABEZYA",
    ],
  },
  {
    id: 6,
    name: "TABLE 6 — FAMILLE DE MAMAN GENEVIÈVE",
    guests: [
      "COUPLE ONCLE AUGUY",
      "COUPLE NAWEJI MUTOMBO",
      "COUPLE KAKOMA",
      "COUPLE TOYO",
      "Couple André Mutenta",
    ],
  },
  {
    id: 7,
    name: "TABLE 7 — FRÈRES ET SŒURS DE HERVÉ",
    guests: [
      "COUPLE RONELLE",
      "COUPLE ARIANE",
      "COUPLE CHRISTINOT",
      "COUPLE MPUTU",
      "COUPLE CHERUBIN FAN",
    ],
  },
  {
    id: 8,
    name: "TABLE 8 — FAMILLE MAMAN GENEVIÈVE",
    guests: ["Réservée Famille Maman Geneviève"],
  },
  {
    id: 9,
    name: "TABLE 9 — SŒURS ET FRÈRES DE HERVÉ",
    guests: [
      "COUPLE GATH ET PATRICK",
      "COUPLE SEM ET BEN",
      "COUPLE NOVELIE ET GIVEN",
      "GAD ET BERNICE",
    ],
  },
  {
    id: 10,
    name: "TABLE 10 — AMIS DE HERVÉ",
    guests: [
      "Couple John Kanyiki",
      "Couple Tresor Bope",
      "Couple Seth A Kashitu",
      "Isaac Kassamba et Sam Kasiya",
      "Priscilla et Lys",
    ],
  },
  {
    id: 11,
    name: "TABLE 11 — AMIS DE HERVÉ",
    guests: [
      "Couple Patrick Bangwe",
      "Couple Christian Tshilumba",
      "Couple Eric Mbumb",
      "Alliance Bope et Franck",
      "Alvine et Deborah Kalo",
    ],
  },
  {
    id: 12,
    name: "TABLE 12 — AMIS DE HERVÉ",
    guests: [
      "M. Zach et David",
      "Ydomack et Evel",
      "Tino et Gamos",
      "YANICK ET NEEMA",
    ],
  },
  {
    id: 13,
    name: "TABLE 13 — FAMILLE MAMAN GENEVIÈVE",
    guests: [
      "COUPLE GLOIRE KATENGA",
      "COUPLE PATIENCE KAPENDA",
      "COUPLE JULE TOKA",
      "COUPLE ASSY MUZALA",
      "COUPLE SYLVIE",
      "COUPLE DEBORAH ET MAMAN MASENGO",
    ],
  },
  {
    id: 14,
    name: "TABLE 14 — FAMILLE MAMAN GENEVIÈVE",
    guests: [
      "COUPLE TINA UMBA",
      "COUPLE PATRICK KAKOMA",
      "COUPLE DOCTA VINCENT",
      "COUPLE RENE MUZALA",
    ],
  },
];

export default function AdminSeatingPlanPage() {
  const [search, setSearch] = useState("");

  const filteredTables = TABLES_PHILADELPHIE.filter((t) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      t.name.toLowerCase().includes(q) ||
      t.guests.some((g) => g.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-title text-3xl font-bold text-[#420D1C]">
            Plan de Table — Salle Philadelphie
          </h1>
          <p className="text-sm text-[#420D1C]/75">
            Répartition officielle des 14 tables pour la réception Black Elegance.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#8E303D] absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une table ou un invité..."
            className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#EBC1B7] bg-white text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filteredTables.map((table) => (
          <div
            key={table.id}
            className="bg-white rounded-3xl border border-[#EBC1B7] p-5 shadow-sm space-y-3"
          >
            <div className="flex items-center justify-between border-b border-[#EBC1B7]/50 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-[#420D1C] text-[#F7E3B5] flex items-center justify-center text-xs font-bold">
                  {table.id}
                </span>
                <h2 className="font-serif-title font-bold text-sm text-[#420D1C]">
                  {table.name}
                </h2>
              </div>
              <Utensils className="w-4 h-4 text-[#8E303D]" />
            </div>

            <ul className="space-y-1.5">
              {table.guests.map((guest, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2 text-xs text-[#420D1C]/90 py-1 px-2.5 rounded-lg bg-[#FFFBF7]"
                >
                  <Users className="w-3.5 h-3.5 text-[#626B35] shrink-0" />
                  <span>{guest}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
