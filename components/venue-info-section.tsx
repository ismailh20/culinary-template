"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Users, Car, UtensilsCrossed } from "lucide-react";
import { EditableText } from "@/components/editable-text";
import { EditableImage } from "@/components/editable-image";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation"; // Added useSearchParams import

interface VenueData {
  event: {
    name: string;
    location: string;
    capacity: number;
    image_venue?: string;
  };
  facilities: Array<{
    id: number;
    name: string;
    description: string;
    category: string; // Added category field for dynamic icon mapping
  }>;
}

export function VenueInfoSection() {
  const searchParams = useSearchParams();
  const [venueData, setVenueData] = useState<VenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchVenueData = async () => {
    try {
      setLoading(true);
      const eventId = searchParams.get("event_id");
      const merchantId = searchParams.get("merchant_id");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/facilities/venue?event_id=${eventId}&merchant_id=${merchantId}`
      );

      const data = await res.json();

      if (error) {
        console.error("[v0] Venue API error:", error);
      } else if (data) {
        const result: VenueData = {
          event: {
            name: data?.event.name,
            location: data?.event.location,
            capacity: data?.event.capacity,
            image_venue: data?.event.image_venue,
          },
          facilities: data.facilities.map((facility:any) => ({
            id: facility.id,
            name: facility.name,
            description: facility.description,
            category: facility.category,
          })),
        };
        console.log(result, "resulut");

        setVenueData(result);
      }
    } catch (error) {
      console.error("[v0] Failed to fetch venue data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVenueData();
  }, [searchParams]); // Add eventId to dependency array to refetch when eventId changes

  const getIconByCategory = (category: string) => {
    switch (category.toUpperCase()) {
      case "PUBLIC":
        return Users;
      case "FOOD":
        return UtensilsCrossed;
      case "PARKING":
        return Car;
      default:
        return Users; // Default fallback icon
    }
  };

  if (loading) {
    return (
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="animate-pulse">Loading venue information...</div>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="text-red-500">Error: {error}</div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <EditableText
            contentKey="venue.title"
            className="text-4xl md:text-5xl font-black mb-4 text-foreground"
            as="h2"
          />
          <EditableText
            contentKey="venue.description"
            className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty"
            as="p"
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <EditableImage
              id="venue-image"
              src={venueData?.event?.image_venue || ""}
              alt={venueData?.event?.name || ""}
              className="w-full h-80 object-cover rounded-lg shadow-lg"
            />
          </div>

          {/* Venue Details */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-primary" />
                  <EditableText contentKey="venue.address.title" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <EditableText
                  contentKey="venue.address.content"
                  defaultValue={venueData?.event?.location}
                  className="text-muted-foreground whitespace-pre-line"
                  as="p"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  <EditableText contentKey="venue.capacity.title" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <EditableText
                  contentKey="venue.capacity.content"
                  defaultValue={venueData?.event?.capacity?.toString()}
                  className="text-muted-foreground"
                  as="p"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>
                  <EditableText contentKey="venue.facilities.title" />
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {(venueData?.facilities?.length ?? 0) > 0
                    ? venueData?.facilities?.map((facility, index) => {
                        const IconComponent = getIconByCategory(
                          facility.category
                        );
                        return (
                          <div
                            key={facility.id || index}
                            className="flex items-center gap-3"
                          >
                            <IconComponent className="w-5 h-5 text-primary flex-shrink-0" />
                            <div>
                              <EditableText
                                contentKey={`venue.facility${index + 1}.title`}
                                defaultValue={facility.name}
                                className="font-medium text-foreground"
                                as="p"
                              />
                              <EditableText
                                contentKey={`venue.facility${
                                  index + 1
                                }.description`}
                                defaultValue={facility.description}
                                className="text-sm text-muted-foreground"
                                as="p"
                              />
                            </div>
                          </div>
                        );
                      })
                    : venueData?.facilities.map((facility, index) => {
                        const IconComponent = getIconByCategory(
                          facility.category
                        );
                        return (
                          <div key={index} className="flex items-center gap-3">
                            <IconComponent className="w-5 h-5 text-primary flex-shrink-0" />
                            <div>
                              <EditableText
                                contentKey={facility.name}
                                className="font-medium text-foreground"
                                as="p"
                              />
                              <EditableText
                                contentKey={facility.description}
                                className="text-sm text-muted-foreground"
                                as="p"
                              />
                            </div>
                          </div>
                        );
                      })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
