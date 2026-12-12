import type { Metadata } from "next";
import { readDb } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { ChallengeStopwatch } from "@/components/ChallengeStopwatch";
import { PaidChallengeBoard } from "@/components/PaidChallengeBoard";
import { RecordTimeBoard } from "@/components/RecordTimeBoard";
import FooterJuansaDigital from "@/components/FooterJuansaDigital";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Concursos | Sunset Bar Santa Marta — Beer Challenge & Record Time",
  description:
    "Rankings oficiales en vivo del Beer Challenge $50K (1 minuto), Record Time gratuito y cronómetro oficial en Sunset Bar Santa Marta.",
};

export default async function ConcursosPage() {
  const db = await readDb();
  const mapsLink = db.socials.links.find((l) => l.platform === "google_maps")?.url;

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 pt-16">
      <Navbar mapsUrl={mapsLink} eventsHref="/#eventos" homeLinks />
      {db.stopwatch.enabled && (
        <section className="w-full px-5 sm:px-10 lg:px-16 2xl:px-24">
          <ChallengeStopwatch config={db.stopwatch} />
        </section>
      )}
      <PaidChallengeBoard
        contestants={db.paidContestants}
        challenge={db.paidChallenge}
      />
      <RecordTimeBoard
        contestants={db.contestants}
        challenge={db.challenge}
      />
      <FooterJuansaDigital theme="dark" companyName="Sunset Bar Santa Marta" />
    </main>
  );
}
