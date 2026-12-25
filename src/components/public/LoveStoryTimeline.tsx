"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, Heart, MapPin } from "lucide-react";
import type { LoveStoryStep } from "@/types/database";
import { getCouplePhotoUrl } from "@/lib/couple-photos";

interface LoveStoryTimelineProps {
  steps: LoveStoryStep[];
  coupleName: string;
}

export function LoveStoryTimeline({
  steps: rawSteps,
  coupleName,
}: LoveStoryTimelineProps) {
  const steps = rawSteps.filter((s) => s.step_key !== "meilleurs-souvenirs");
  const [activeId, setActiveId] = useState<string>(steps[0]?.id || "");

  return (
    <div className="floral-pattern-bg py-14 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-[0.25em] text-[#8E303D] font-semibold">
            {coupleName}
          </span>
          <h1 className="mt-2 font-serif-title text-4xl sm:text-5xl font-bold text-[#420D1C]">
            NOTRE BELLE HISTOIRE
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#420D1C]/80 max-w-2xl mx-auto">
            Chaque étape qui nous a conduits jusqu&apos;au plus beau jour de
            notre vie. Cliquez sur un chapitre pour explorer nos souvenirs.
          </p>
        </div>

        {/* Barre de navigation rapide chronologique */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {steps.map((step, index) => (
            <button
              key={step.id}
              type="button"
              onClick={() => {
                setActiveId(step.id);
                document
                  .getElementById(`story-${step.id}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all border ${
                activeId === step.id
                  ? "bg-[#420D1C] text-[#F7E3B5] border-[#420D1C] shadow-md"
                  : "bg-white/90 text-[#420D1C] border-[#EBC1B7] hover:bg-[#F7E3B5]/50"
              }`}
            >
              {index + 1}. {step.title}
            </button>
          ))}
        </div>

        {/* Chronologie verticale */}
        <div className="relative space-y-10 before:hidden md:before:block before:absolute before:left-1/2 before:top-4 before:bottom-4 before:w-0.5 before:bg-[#EBC1B7] before:-translate-x-1/2">
          {steps.map((step, index) => {
            const isLeft = index % 2 === 0;
            return (
              <motion.article
                id={`story-${step.id}`}
                key={step.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5 }}
                onClick={() => setActiveId(step.id)}
                className={`relative md:grid md:grid-cols-2 md:gap-10 items-center cursor-pointer`}
              >
                {/* Point central sur la ligne */}
                <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#420D1C] border-4 border-[#F7E3B5] text-[#F7E3B5] items-center justify-center z-10 shadow">
                  <Heart className="w-4 h-4 fill-current" />
                </div>

                {/* Carte Texte */}
                <div
                  className={`bg-white/95 rounded-3xl p-6 sm:p-8 border transition-all shadow-sm ${
                    activeId === step.id
                      ? "border-[#8E303D] ring-2 ring-[#EBC1B7]"
                      : "border-[#EBC1B7]/70"
                  } ${isLeft ? "md:col-start-1" : "md:col-start-2"}`}
                >
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold uppercase tracking-wider text-[#8E303D] mb-2">
                    <span className="inline-flex items-center gap-1.5 bg-[#F7E3B5]/70 px-3 py-1 rounded-full text-[#420D1C]">
                      <Calendar className="w-3.5 h-3.5" />
                      {step.date_label}
                    </span>
                    {step.location && (
                      <span className="inline-flex items-center gap-1 text-[#626B35]">
                        <MapPin className="w-3.5 h-3.5" />
                        {step.location}
                      </span>
                    )}
                  </div>
                  <h2 className="font-serif-title text-2xl font-bold text-[#420D1C]">
                    {step.title}
                  </h2>
                  <p className="mt-3 text-sm sm:text-base text-[#420D1C]/80 leading-relaxed">
                    {step.description}
                  </p>
                </div>

                {/* Carte Photo */}
                <div
                  className={`mt-4 md:mt-0 ${
                    isLeft
                      ? "md:col-start-2 md:row-start-1"
                      : "md:col-start-1 md:row-start-1"
                  }`}
                >
                  <div className="overflow-hidden rounded-3xl border-2 border-[#EBC1B7] shadow-md aspect-[4/3] bg-[#FFFBF7]">
                    <img
                      src={getCouplePhotoUrl(step.image_url)}
                      alt={step.title}
                      className="w-full h-full object-cover object-top hover:scale-[1.02] transition-transform duration-500"
                    />
                  </div>
                  {step.step_key === "demande-mariage" && (
                    <div className="mt-4 overflow-hidden rounded-3xl border-2 border-[#EBC1B7] shadow-md aspect-[4/3] bg-[#FFFBF7]">
                      <img
                        src="/images/couple/demande-mariage-2.jpg"
                        alt={`${step.title} — Souvenir 2`}
                        className="w-full h-full object-cover object-top hover:scale-[1.02] transition-transform duration-500"
                      />
                    </div>
                  )}
                  {step.step_key === "dot" && (
                    <div className="mt-4 overflow-hidden rounded-3xl border-2 border-[#EBC1B7] shadow-md aspect-[4/3] bg-[#FFFBF7]">
                      <img
                        src="/images/couple/dot-2.jpg"
                        alt={`${step.title} — Souvenir 2`}
                        className="w-full h-full object-cover object-top hover:scale-[1.02] transition-transform duration-500"
                      />
                    </div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
