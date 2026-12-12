import { readDb } from "@/lib/db";
import { visibleEvents } from "@/lib/events";
import { Navbar } from "@/components/Navbar";
import { HeroVideo } from "@/components/HeroVideo";
import { SunsetDivider } from "@/components/SunsetDivider";
import { EventsSection } from "@/components/EventsSection";
import { HorizontalGallery } from "@/components/HorizontalGallery";
import { SocialSection } from "@/components/SocialSection";
import FooterJuansaDigital from "@/components/FooterJuansaDigital";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readDb();
  const mapsLink = db.socials.links.find((l) => l.platform === "google_maps")?.url;

  const shownEvents = db.eventsSettings.enabled
    ? visibleEvents(db.events, Date.now())
    : [];
  const galleryIds = db.gallery.map((g) => g.id);
  const linkedIds = shownEvents
    .map((ev) => ev.galleryItemId)
    .filter((id): id is string => Boolean(id) && galleryIds.includes(id as string));

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100">
      <Navbar
        mapsUrl={mapsLink}
        eventsHref={shownEvents.length > 0 ? "#eventos" : "#galeria"}
      />
      <HeroVideo />
      <SunsetDivider banner={db.banner} mapsUrl={mapsLink}>
        <EventsSection
          events={shownEvents}
          settings={db.eventsSettings}
          galleryIds={galleryIds}
          whatsappUrl={db.banner.whatsappUrl}
        />
      </SunsetDivider>
      <HorizontalGallery
        items={db.gallery}
        settings={db.gallerySettings}
        contestants={db.contestants}
        challenge={db.challenge}
        paidContestants={db.paidContestants}
        paidChallenge={db.paidChallenge}
        linkedIds={linkedIds}
      />
      <SocialSection socials={db.socials} />
      <FooterJuansaDigital theme="dark" companyName="Sunset Bar Santa Marta" />
    </main>
  );
}
