"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, MapPin } from "lucide-react";
import { EditableText } from "@/components/editable-text";
import { EditableImage } from "@/components/editable-image";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation"; // Added useSearchParams import
import { createBrowserClient } from "@supabase/ssr";

interface GuestData {
  id: number;
  name: string;
  category: string;
  image?: string; // Changed from image_url to image to match API response
  guest_schedules: Array<{
    // Changed from schedules to guest_schedules to match API response
    day: string;
    stage: string;
    time: string;
  }>;
}

export function GuestStarsSection() {
  const [guestsData, setGuestsData] = useState<GuestData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const searchParams = useSearchParams(); // Added useSearchParams to read URL parameters

  const fetchGuestsData = async () => {
    setLoading(true);
    const eventId = searchParams.get("event_id"); // Get event_id from URL
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/guests/stars?event_id=${eventId}`
      );

      if (!res.ok) {
        throw new Error("Failed to fetch guest stars");
      }

      const guests = await res.json();
      console.log(guests, "guest stars");
      

      if (guests && guests.length > 0) {
        // Transform the data to match the UI structure
        const transformedGuests = guests.map((guest: any, index: number) => {
          const schedule = guest.guest_schedules?.[0]; // Get first schedule
          const scheduleDate = schedule?.schedule_date
            ? new Date(schedule.schedule_date)
            : null;
          const dayNumber = scheduleDate ? scheduleDate.getDate() - 14 : 1; // Assuming event starts on 15th
          const result: GuestData = {
            id: Number.parseInt(guest.id),
            name: guest.name.toString(),
            category: guest.category.toString(),
            image:
              guest.image?.toString() ||
              `/placeholder.svg?height=300&width=400&query=${encodeURIComponent(
                guest.name + " performer"
              )}`,
            guest_schedules: [
              {
                day: `Hari ${Math.max(1, Math.min(3, dayNumber))}`,
                stage: schedule?.stage.toString() || "Main Stage",
                time: schedule.toString()
                  ? `${schedule.start_time.slice(
                      0,
                      5
                    )} - ${schedule.end_time.slice(0, 5)}`
                  : "19:00 - 20:30",
              },
            ],
          };

          return result;
        });

        setGuestsData(transformedGuests);
      }
      console.log(
        "[v0] Finished fetching guest stars, loading set to false",
        guestsData
      );
    } catch (error) {
      console.error("[v0] Error fetching guest stars:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuestsData();
  }, [searchParams]); // Add eventId to dependency array

  if (loading) {
    return (
      <section className="py-20 px-4 bg-muted/30">
        <div className="max-w-6xl mx-auto text-center">
          <div className="animate-pulse">Loading guest stars...</div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 px-4 bg-muted/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <EditableText
            contentKey="guests.title"
            className="text-4xl md:text-5xl font-black mb-4 text-foreground"
            as="h2"
          />
          <EditableText
            contentKey="guests.description"
            className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty"
            as="p"
          />
        </div>

        {error ? (
          <div className="text-center text-red-500 mb-8">Error: {error}</div>
        ) : null}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {guestsData.length > 0
            ? guestsData.map((guest) => (
                <Card
                  key={guest.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="relative">
                    <EditableImage
                      id={`chef-${guest.id}`}
                      src={
                        guest.image ||
                        `/placeholder.svg?height=256&width=400&query=Indonesian chef ${guest.name}` // Changed from image_url to image
                      }
                      alt={guest.name}
                      className="w-full h-64 object-cover"
                    />
                    <div className="absolute top-4 left-4 flex gap-2">
                      {guest.guest_schedules &&
                        guest.guest_schedules.length > 0 && ( // Changed from schedules to guest_schedules
                          <>
                            <Badge
                              variant="secondary"
                              className="bg-primary text-primary-foreground"
                            >
                              {guest.guest_schedules[0].day}
                            </Badge>
                            <Badge variant="outline" className="bg-white/90">
                              <MapPin className="w-3 h-3 mr-1" />
                              {guest.guest_schedules[0].stage}
                            </Badge>
                          </>
                        )}
                    </div>
                  </div>

                  <CardContent className="p-6">
                    <h3 className="text-xl font-bold mb-2 text-foreground">
                      {guest.name}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      {guest.category}
                    </p>
                    {guest.guest_schedules &&
                      guest.guest_schedules.length > 0 && ( // Changed from schedules to guest_schedules
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Clock className="w-4 h-4 mr-2" />
                          {guest.guest_schedules[0].time}
                        </div>
                      )}
                  </CardContent>
                </Card>
              ))
            : guestsData.map((chef) => (
                <Card
                  key={chef.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  <div className="relative">
                    <EditableImage
                      id={`chef-${chef.id}`}
                      src={chef.image ?? ""}
                      alt={`Chef ${chef.id}`}
                      className="w-full h-64 object-cover"
                    />
                  </div>
                </Card>
              ))}
        </div>
      </div>
    </section>
  );
}
