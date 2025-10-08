"use client";

import { Calendar, MapPin } from "lucide-react";
import { EditableText } from "@/components/editable-text";
import { EditableImage } from "@/components/editable-image";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { da } from "date-fns/locale";

interface EventData {
  name: string;
  description: string;
  location: string;
  start_date: string;
  end_date: string;
  image_url?: string;
}

export function HeroSection() {
  const searchParams = useSearchParams();
  const [eventData, setEventData] = useState<EventData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // useEffect(() => {
  //   const fetchEventData = async () => {
  //     try {
  //       if (searchParams) {
  //         console.log(
  //           "[v0] Current URL search params:",
  //           searchParams.toString()
  //         );
  //         console.log(
  //           "[v0] Raw event_id from URL:",
  //           searchParams.get("event_id")
  //         );
  //         console.log(
  //           "[v0] Raw merchant_id from URL:",
  //           searchParams.get("merchant_id")
  //         );

  //         eventId = searchParams.get("event_id") || "1";
  //         merchantId = searchParams.get("merchant_id") || "1";
  //       } else {
  //         if (typeof window !== "undefined") {
  //           const urlParams = new URLSearchParams(window.location.search);
  //           eventId = urlParams.get("event_id") || "1";
  //           merchantId = urlParams.get("merchant_id") || "1";
  //           console.log(
  //             "[v0] Using window.location fallback - eventId:",
  //             eventId,
  //             "merchantId:",
  //             merchantId
  //           );
  //         }
  //       }

  //       console.log("[v0] Final eventId:", eventId);
  //       console.log("[v0] Final merchantId:", merchantId);
  //       console.log("[v0] Fetching event data for:", { eventId, merchantId });

  //       const response = await fetch(
  //         `/api/events?event_id=${eventId}&merchant_id=${merchantId}`
  //       );
  //       console.log(response, "Response received from /api/events");

  //       if (!response.ok) {
  //         throw new Error(`Failed to fetch event: ${response.status}`);
  //       }
  //       const result = await response.json();

  //       if (result.success && result.data) {
  //         console.log("[v0] Event data received:", result.data);
  //         setEventData({
  //           name: result.data.name,
  //           description: result.data.description,
  //           location: result.data.location,
  //           start_date: result.data.start_date,
  //           end_date: result.data.end_date,
  //           image_url: result.data.image_venue,
  //         });
  //       } else {
  //         throw new Error("Invalid API response format");
  //       }
  //     } catch (err) {
  //       console.error("[v0] Error fetching event data:", err);
  //       console.log(
  //         "[v0] Failed to fetch event data:",
  //         err instanceof Error ? err.message : "Unknown error"
  //       );
  //       setError(err instanceof Error ? err.message : "Unknown error");
  //       setEventData(null);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchEventData();
  // }, [searchParams]);

  useEffect(() => {
    const fetchEventData = async () => {
      const eventId = searchParams.get("event_id");
      const merchantId = searchParams.get("merchant_id");
      
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/events?event_id=${eventId}&merchant_id=${merchantId}`);
        const data = await res.json();

        if (data.error) {
          console.error("[v0] Events query error:", data.error)
          setError(data.error.message || "Failed to load event data")
          return
        }
        console.log(data, "event data");
        

        setEventData(data)
        setLoading(false)
      } catch (error) {
        console.error("Failed to fetch event data:", error)
      }
    };

    fetchEventData();
  }, []);

  const formatDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const options: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "long",
      year: "numeric",
    };

    if (start.toDateString() === end.toDateString()) {
      return start.toLocaleDateString("id-ID", options);
    }

    return `${start.toLocaleDateString(
      "id-ID",
      options
    )} - ${end.toLocaleDateString("id-ID", options)}`;
  };

  const scrollToTicketForm = () => {
    const ticketSection = document.getElementById("ticket-form");
    ticketSection?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        <EditableImage
          id="hero-background"
          src={
            eventData?.image_url ||
            "/indonesian-culinary-festival-with-traditional-dish.jpg"
          }
          alt="Indonesian Culinary Festival Background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      {/* Content */}
      <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-black mb-6 text-balance">
          <EditableText
            contentKey="hero.title"
            className="text-primary"
            as="span"
            defaultValue={eventData?.name}
          />
        </h1>

        <EditableText
          contentKey="hero.description"
          className="text-xl md:text-2xl mb-8 text-pretty leading-relaxed max-w-2xl mx-auto block"
          as="p"
          defaultValue={
            eventData?.description ||
            "Nikmati pengalaman kuliner terbaik dengan berbagai hidangan tradisional dan modern dari seluruh Indonesia"
          }
        />

        <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-8 text-lg">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-accent" />
            <EditableText
              contentKey="hero.date"
              defaultValue={
                eventData
                  ? formatDateRange(eventData.start_date, eventData.end_date)
                  : "15-17 September 2024"
              }
            />
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-accent" />
            <EditableText
              contentKey="hero.location"
              defaultValue={eventData?.location || "Jakarta Convention Center"}
            />
          </div>
        </div>

        {loading && (
          <div className="mb-4 text-sm opacity-75">
            Loading event information...
          </div>
        )}

        {error && (
          <div className="mb-4 text-sm text-red-300">
            Failed to load event data. Using editable content.
          </div>
        )}

        <Button
          size="lg"
          className="text-lg px-8 py-6 bg-primary hover:bg-primary/90"
          onClick={scrollToTicketForm}
        >
          <EditableText
            contentKey="hero.button"
            defaultValue="Beli Tiket Sekarang"
          />
        </Button>
      </div>
    </section>
  );
}
