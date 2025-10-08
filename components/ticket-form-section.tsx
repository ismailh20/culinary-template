"use client";

import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { QRCode } from "react-qrcode-logo";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Check,
  User,
  CreditCard,
  Ticket,
  Calendar,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { EditableText } from "./editable-text";
import { useSearchParams } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

type TicketType = {
  id: number;
  ticket_type: string;
  price: number;
  quantity_available: number;
  valid_from_date: string;
  valid_to_date: string;
  access_special_show: boolean;
  displayText: string;
};

type TicketCategory = "single" | "group" | "bundle";

type FormData = {
  ticketType: TicketType | null;
  category: TicketCategory | null;
  quantity: number;
  participants: Array<{
    fullName: string;
    email: string;
    phone: string;
    address: string;
    age: string;
    gender: string;
    ticketType: TicketType | null;
  }>;
  startDate: string;
  endDate: string;
};

const steps = [
  { id: 1, title: "Pilih Tiket", icon: Ticket },
  { id: 2, title: "Data Peserta", icon: User },
  { id: 3, title: "Konfirmasi", icon: CreditCard },
];

export function TicketFormSection() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [eventData, setEventData] = useState<any>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<any>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const qrRef = useRef<HTMLDivElement | null>(null);
  const [ticketDetailId, setTicketDetailId] = useState<number | null>(null);

  const [formData, setFormData] = useState<FormData>({
    ticketType: null,
    category: null,
    quantity: 1,
    participants: [],
    startDate: "",
    endDate: "",
  });

  useEffect(() => {
    const fetchTicketTypes = async () => {
      const eventId = searchParams.get("event_id");
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/tickets/event?event_id=${eventId}`
        );
        const data = await res.json();

        if (!res.ok) {
          console.error("[v0] Supabase tickets error:", data);
        } else if (data) {
          // Transform data to match expected format
          const transformedData = data.map((ticket: TicketType) => ({
            ...ticket,
            displayText: `${ticket.ticket_type} `,
          }));
          setTicketTypes(transformedData);
          console.log(data, "<<< Ticket Types");
        }
      } catch (error) {
        console.error("[v0] Failed to fetch ticket types:", error);
      }
    };

    fetchTicketTypes();
  }, [searchParams]); // Add eventId to dependency array

  useEffect(() => {
    const fetchEventInfo = async () => {
      try {
        const eventId = searchParams.get("event_id");
        const merchantId = searchParams.get("merchant_id");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/events?event_id=${eventId}&merchant_id=${merchantId}`
        );
        const eventInfo = await res.json();

        if (eventInfo.error) {
          console.error("[v0] Events query error:", eventInfo.error);
          return;
        }

        setEventData(eventInfo);

        const startDate = eventInfo.start_date.split("T")[0];
        const endDate = eventInfo.end_date.split("T")[0];

        setFormData((prev) => ({
          ...prev,
          startDate,
          endDate,
        }));

        setApiError(null);
        console.log("[v0] Event data loaded successfully:", eventInfo);
      } catch (error) {
        console.error("[v0] Failed to fetch event data:", error);
        setApiError("Gagal memuat data event, menggunakan data default");

        setFormData((prev) => ({
          ...prev,
          startDate: "2025-03-15",
          endDate: "2025-03-17",
        }));
      }
    };

    fetchEventInfo();
  }, [searchParams]);

  const initializeParticipants = (quantity: number) => {
    const participantCount = formData.category === "bundle" ? 1 : quantity;
    const participants = Array.from({ length: participantCount }, () => ({
      fullName: "",
      email: "",
      phone: "",
      address: "",
      age: "",
      gender: "",
      ticketType: formData.ticketType,
    }));
    setFormData((prev) => ({ ...prev, participants }));
  };

  const updateParticipant = (
    index: number,
    field: string,
    value: string | TicketType | null
  ) => {
    setFormData((prev) => ({
      ...prev,
      participants: prev.participants.map((participant, i) =>
        i === index ? { ...participant, [field]: value } : participant
      ),
    }));
  };

  const handleStep1Submit = () => {
    if (formData.ticketType && formData.category) {
      const quantity =
        formData.category === "group" || formData.category === "bundle"
          ? formData.quantity
          : 1;
      initializeParticipants(quantity);
      setCurrentStep(2);
    }
  };

  const handleStep2Submit = async () => {
    const allFieldsFilled = formData.participants.every(
      (participant) =>
        participant.fullName &&
        participant.email &&
        participant.phone &&
        participant.address &&
        participant.age &&
        (formData.category === "bundle" || participant.gender) &&
        participant.ticketType
    );

    if (!allFieldsFilled) return;

    setIsLoading(true);
    setBookingError(null);

    try {
      const mainParticipant = formData.participants[0];
      const eventId = searchParams.get("event_id") || "3";
      const bookingData = {
        name: mainParticipant.fullName,
        email: mainParticipant.email,
        phone: mainParticipant.phone,
        address: mainParticipant.address,
        age: mainParticipant.age,
        gender: mainParticipant.gender || "male",
        ticketType: `${
          mainParticipant.ticketType?.displayText
        } - Rp ${mainParticipant.ticketType?.price.toLocaleString("id-ID")}`,
        ticketQuantity:
          formData.category === "bundle"
            ? formData.quantity
            : formData.participants.length,
        startDate: formData.startDate,
        endDate: formData.endDate,
        eventId: Number.parseInt(eventId),
        groupMembers:
          formData.category === "group"
            ? formData.participants.map((p) => ({
                name: p.fullName,
                email: p.email,
                phone: p.phone,
                address: p.address,
                age: p.age,
                gender: p.gender,
              }))
            : [],
      };

      console.log("[v0] Submitting booking:", bookingData);

      if (formData.category !== "group") {
        await handleInsertBooking(bookingData, mainParticipant, eventId);
      }

      if (formData.category === "group") {
        console.log("[v0] Submitting group booking:", formData.participants);
        console.log("[v0] Main participant:", mainParticipant);
        console.log("bookingData", bookingData);

        for (const participant of formData.participants) {
          await handleInsertBooking(bookingData, participant, eventId);
        }
      }

      // console.log("[v0] Booking successful:", result);
      // setBookingResult(result.data);
      setCurrentStep(3);
    } catch (error) {
      console.error("[v0] Booking error:", error);
      setBookingError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat memproses pesanan"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleInsertBooking = async (
    bookingData: any,
    mainParticipant: any,
    eventId: string
  ) => {
    let insertUser = 0;

    while (insertUser <= bookingData.groupMembers.length) {
      console.log(insertUser, bookingData.groupMembers.length, "<<< loop");

      const userData = {
        name: bookingData.length
          ? bookingData.groupMembers[insertUser].name
          : bookingData.name,
        email: bookingData.length
          ? bookingData.groupMembers[insertUser].email
          : bookingData.email,
        phone: bookingData.length
          ? bookingData.groupMembers[insertUser].phone
          : bookingData.phone,
      };

      const resUser = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/users/upsert`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(userData),
        }
      );

      const user = await resUser.json();
      console.log(user, "<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<");

      if (!resUser.ok) {
        console.error("[v0] User insert error:", user);
      }
      const orderData = {
        user_id: user?.id,
        event_id: Number.parseInt(eventId),
        order_date: new Date().toISOString(),
        status: "paid",
        quantity: Number.parseInt(formData.quantity.toString()),
        price: (mainParticipant.ticketType?.price || 0) * formData.quantity,
        ticket_id: ticketTypes.find((t) =>
          ticketTypes.includes(mainParticipant.ticketType!)
        )?.id,
      };

      const resOrder = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/order-transactions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(orderData),
        }
      );

      const order = await resOrder.json();

      console.log(order, "<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<<");

      if (!resOrder.ok) {
        console.error("[v0] Order insert error:", order);
      }

      const ticketDetail = {
        name: bookingData.name,
        email: bookingData.email,
        phone: bookingData.phone,
        address: bookingData.address,
        age: bookingData.age,
        gender: bookingData.gender,
        ticket_status: "valid",
        event_date: bookingData.startDate
          ? new Date(bookingData.startDate).toISOString().split("T")[0]
          : null,
        order_id: order.id,
      };

      const resTicket = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/ticket-details`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ticketDetail),
        }
      );

      const dataTicket = await resTicket.json();

      if (!resTicket.ok) {
        alert(`Booking failed: ${dataTicket}`);
      }
      console.log(dataTicket, "<<< Ticket Detail");
      setTicketDetailId(dataTicket.id);
      insertUser++;
    }
  };

  const resetForm = () => {
    setFormData({
      ticketType: null,
      category: null,
      quantity: 1,
      participants: [],
      startDate: formData.startDate,
      endDate: formData.endDate,
    });
    setCurrentStep(1);
    setIsLoading(false);
    setBookingResult(null);
    setBookingError(null);
  };

  const generateQRCode = () => {
    return Math.random().toString(36).substr(2, 9).toUpperCase();
  };

  const calculateDays = () => {
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const totalPrice = formData.participants.reduce((total, participant) => {
    if (participant.ticketType) {
      return total + participant.ticketType.price * calculateDays();
    }
    return total;
  }, 0);

  return (
    <section
      id="ticket-form"
      className="py-20 px-4 bg-gradient-to-br from-primary/5 to-accent/5"
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <EditableText
            id="ticket-form-title"
            defaultValue="Pesan Tiket Anda"
            className="text-4xl md:text-5xl font-black mb-4 text-foreground"
            as="h2"
          />
          <EditableText
            id="ticket-form-description"
            defaultValue="Ikuti langkah mudah untuk mendapatkan tiket festival kuliner terbaik"
            className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty"
            as="p"
          />
          {apiError && (
            <div className="mt-4 p-3 bg-yellow-100 border border-yellow-300 rounded-lg text-yellow-800 text-sm">
              {apiError}
            </div>
          )}
          {bookingError && (
            <div className="mt-4 p-3 bg-red-100 border border-red-300 rounded-lg text-red-800 text-sm">
              {bookingError}
            </div>
          )}
          {/* {eventData && (
            <div className="mt-4 p-3 bg-green-100 border border-green-300 rounded-lg text-green-800 text-sm">
              Event: {eventData.name} | Lokasi: {eventData.location}
            </div>
          )} */}
        </div>

        <div className="flex justify-center mb-12 overflow-x-auto">
          <div className="flex items-center space-x-2 sm:space-x-4 md:space-x-8 min-w-max px-4">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full border-4 transition-all duration-300 ${
                      currentStep >= step.id
                        ? "bg-primary border-primary text-primary-foreground shadow-lg"
                        : "border-muted-foreground/30 text-muted-foreground bg-background"
                    }`}
                  >
                    {currentStep > step.id ? (
                      <Check className="w-6 h-6" />
                    ) : (
                      <step.icon className="w-6 h-6" />
                    )}
                  </div>
                  <EditableText
                    id={`step-${step.id}-title`}
                    defaultValue={step.title}
                    className={`mt-2 font-semibold text-xs sm:text-sm ${
                      currentStep >= step.id
                        ? "text-primary"
                        : "text-muted-foreground"
                    } text-center whitespace-nowrap`}
                    as="span"
                  />
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={`w-8 sm:w-12 md:w-20 h-1 mx-2 sm:mx-4 md:mx-6 rounded-full transition-all duration-300 ${
                      currentStep > step.id
                        ? "bg-primary"
                        : "bg-muted-foreground/20"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <Card className="shadow-xl border-0 bg-background/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-t-lg">
            <CardTitle className="text-2xl flex items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold">
                  {currentStep}
                </span>
              </div>
              <EditableText
                id={`current-step-title`}
                defaultValue={steps[currentStep - 1].title}
                className=""
                as="span"
              />
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            {currentStep === 1 && (
              <div className="space-y-8">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <EditableText
                      id="ticket-type-label"
                      defaultValue="Jenis Tiket"
                      className="text-lg font-semibold"
                      as={Label}
                      htmlFor="ticket-type"
                    />
                    <Select
                      value={formData.ticketType?.ticket_type || ""}
                      onValueChange={(value) => {
                        const ticket = ticketTypes.find(
                          (t) => t.ticket_type === value
                        );
                        setFormData((prev) => ({
                          ...prev,
                          ticketType: ticket || null,
                        }));
                      }}
                    >
                      <SelectTrigger className="h-14 text-lg">
                        <SelectValue placeholder="Pilih jenis tiket" />
                      </SelectTrigger>
                      <SelectContent>
                        {ticketTypes.map((ticket) => (
                          <SelectItem
                            key={ticket.id}
                            value={ticket.ticket_type}
                            className="text-lg py-3"
                          >
                            <div className="flex justify-between items-center w-full">
                              <span>{ticket.displayText}</span>
                              <span className="font-semibold text-primary">
                                Rp {ticket.price.toLocaleString("id-ID")}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-3">
                    <EditableText
                      id="category-label"
                      defaultValue="Kategori Tiket"
                      className="text-lg font-semibold"
                      as={Label}
                      htmlFor="category"
                    />
                    <Select
                      disabled={!formData.ticketType}
                      value={formData.category || ""}
                      onValueChange={(value: TicketCategory) => {
                        setFormData((prev) => ({
                          ...prev,
                          category: value,
                          quantity: value === "group" ? 0 : 1,
                        }));
                      }}
                    >
                      <SelectTrigger className="h-14 text-lg">
                        <SelectValue placeholder="Pilih kategori tiket" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single" className="text-lg py-3">
                          Single Ticket
                        </SelectItem>
                        <SelectItem value="group" className="text-lg py-3">
                          Group Ticket
                        </SelectItem>
                        <SelectItem value="bundle" className="text-lg py-3">
                          Bundle
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {formData.category === "group" && (
                  <div className="space-y-3">
                    <EditableText
                      id="quantity-label"
                      defaultValue="Jumlah Tiket"
                      className="text-lg font-semibold"
                      as={Label}
                      htmlFor="quantity"
                    />
                    <Select
                      value={
                        formData.quantity > 1
                          ? formData.quantity.toString()
                          : ""
                      }
                      onValueChange={(value) =>
                        setFormData((prev) => ({
                          ...prev,
                          quantity: Number.parseInt(value),
                        }))
                      }
                    >
                      <SelectTrigger className="h-14 text-lg">
                        <SelectValue placeholder="Pilih jumlah tiket" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2" className="text-lg py-3">
                          2 Tiket
                        </SelectItem>
                        <SelectItem value="3" className="text-lg py-3">
                          3 Tiket
                        </SelectItem>
                        <SelectItem value="4" className="text-lg py-3">
                          4 Tiket
                        </SelectItem>
                        <SelectItem value="5" className="text-lg py-3">
                          5 Tiket
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {formData.category === "bundle" && (
                  <div className="space-y-3">
                    <EditableText
                      id="bundle-quantity-label"
                      defaultValue="Jumlah Tiket"
                      className="text-lg font-semibold"
                      as={Label}
                      htmlFor="quantity"
                    />
                    <Input
                      className="h-14 text-lg"
                      type="number"
                      min="2"
                      max="20"
                      value={formData.quantity}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          quantity: Number.parseInt(e.target.value) || 2,
                        }))
                      }
                      placeholder="Masukkan jumlah tiket"
                    />
                  </div>
                )}

                {formData.ticketType && formData.category && (
                  <div className="p-6 bg-primary/5 rounded-lg border border-primary/20">
                    <EditableText
                      id="summary-title"
                      defaultValue="Ringkasan Pilihan"
                      className="font-semibold text-lg mb-2"
                      as="h3"
                    />
                    <div className="space-y-2 text-muted-foreground">
                      <p>
                        Jenis Tiket:{" "}
                        <span className="font-medium text-foreground">
                          {formData.ticketType.displayText}
                        </span>
                      </p>
                      <p>
                        Kategori:{" "}
                        <span className="font-medium text-foreground">
                          {formData.category === "single"
                            ? "Single Ticket"
                            : formData.category === "group"
                            ? "Group Ticket"
                            : "Bundle"}
                        </span>
                      </p>
                      {(formData.category === "group" ||
                        formData.category === "bundle") && (
                        <p>
                          Jumlah:{" "}
                          <span className="font-medium text-foreground">
                            {formData.quantity} tiket
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <button
                  onClick={handleStep1Submit}
                  disabled={
                    !formData.ticketType ||
                    !formData.category ||
                    (formData.category === "group" && formData.quantity < 2)
                  }
                  className="w-full h-14 text-lg font-semibold bg-primary text-primary-foreground rounded-lg"
                >
                  Lanjut ke Data Peserta
                </button>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg">
                  <Badge variant="secondary" className="text-lg px-4 py-2">
                    {formData.ticketType?.displayText}
                  </Badge>
                  <span className="text-muted-foreground">
                    {formData.category === "group" ||
                    formData.category === "bundle"
                      ? `${formData.quantity} tiket`
                      : "1 tiket"}
                  </span>
                </div>

                {formData.category === "bundle" && (
                  <div className="space-y-3">
                    <EditableText
                      id="bundle-quantity-title"
                      defaultValue="Jumlah Tiket"
                      className="text-lg font-semibold"
                      as={Label}
                    />
                    <Input
                      className="h-14 text-lg bg-muted/50"
                      value={`${formData.quantity} tiket`}
                      disabled
                      readOnly
                    />
                    <EditableText
                      id="bundle-info-text"
                      defaultValue="Untuk pembelian bundle, cukup isi data 1 perwakilan saja"
                      className="text-sm text-muted-foreground"
                      as="p"
                    />
                  </div>
                )}

                {formData.participants.map((participant, index) => (
                  <Card key={index} className="border-2 border-muted/50">
                    <CardHeader className="bg-muted/30">
                      <CardTitle className="text-xl">
                        {formData.category === "bundle"
                          ? "Data Perwakilan"
                          : formData.category === "group"
                          ? `Peserta ${index + 1}`
                          : "Data Peserta"}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <EditableText
                            id="fullname-label"
                            defaultValue="Nama Lengkap"
                            className="text-base font-medium"
                            as={Label}
                          />
                          <Input
                            className="h-12"
                            value={participant.fullName}
                            onChange={(e) =>
                              updateParticipant(
                                index,
                                "fullName",
                                e.target.value
                              )
                            }
                            placeholder="Masukkan nama lengkap"
                          />
                        </div>
                        <div className="space-y-2">
                          <EditableText
                            id="email-label"
                            defaultValue="Email"
                            className="text-base font-medium"
                            as={Label}
                          />
                          <Input
                            className="h-12"
                            type="email"
                            value={participant.email}
                            onChange={(e) =>
                              updateParticipant(index, "email", e.target.value)
                            }
                            placeholder="Masukkan email"
                          />
                        </div>
                        <div className="space-y-2">
                          <EditableText
                            id="phone-label"
                            defaultValue="Nomor Telepon"
                            className="text-base font-medium"
                            as={Label}
                          />
                          <Input
                            className="h-12"
                            value={participant.phone}
                            onChange={(e) =>
                              updateParticipant(index, "phone", e.target.value)
                            }
                            placeholder="Masukkan nomor telepon"
                          />
                        </div>
                        <div className="space-y-2">
                          <EditableText
                            id="age-label"
                            defaultValue="Usia"
                            className="text-base font-medium"
                            as={Label}
                          />
                          <Input
                            className="h-12"
                            type="number"
                            value={participant.age}
                            onChange={(e) =>
                              updateParticipant(index, "age", e.target.value)
                            }
                            placeholder="Masukkan usia"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <EditableText
                          id="address-label"
                          defaultValue="Alamat"
                          className="text-base font-medium"
                          as={Label}
                        />
                        <Textarea
                          className="min-h-[100px]"
                          value={participant.address}
                          onChange={(e) =>
                            updateParticipant(index, "address", e.target.value)
                          }
                          placeholder="Masukkan alamat lengkap"
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <EditableText
                            id="ticket-type-step2-label"
                            defaultValue="Jenis Tiket"
                            className="text-base font-medium"
                            as={Label}
                          />
                          <Select
                            defaultValue={formData.ticketType?.ticket_type}
                            onValueChange={(value) => {
                              const ticket = ticketTypes.find(
                                (t) => t.ticket_type === value
                              );
                              updateParticipant(
                                index,
                                "ticketType",
                                ticket || null
                              );
                            }}
                          >
                            <SelectTrigger className="h-12">
                              <SelectValue placeholder="Pilih jenis tiket" />
                            </SelectTrigger>
                            <SelectContent>
                              {ticketTypes.map((ticket) => (
                                <SelectItem
                                  key={ticket.id}
                                  value={ticket.ticket_type}
                                >
                                  {ticket.displayText} - Rp{" "}
                                  {ticket.price.toLocaleString("id-ID")}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        {formData.category !== "bundle" && (
                          <div className="space-y-2">
                            <EditableText
                              id="gender-label"
                              defaultValue="Jenis Kelamin"
                              className="text-base font-medium"
                              as={Label}
                            />
                            <Select
                              onValueChange={(value) =>
                                updateParticipant(index, "gender", value)
                              }
                            >
                              <SelectTrigger className="h-12">
                                <SelectValue placeholder="Pilih jenis kelamin" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="male">Laki-laki</SelectItem>
                                <SelectItem value="female">
                                  Perempuan
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <EditableText
                      id="start-date-label"
                      defaultValue="Tanggal Mulai Event"
                      className="text-base font-medium flex items-center gap-2"
                      as={Label}
                    >
                      <Calendar className="w-4 h-4" />
                    </EditableText>
                    <Input
                      className="h-12 cursor-pointer"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          startDate: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <EditableText
                      id="end-date-label"
                      defaultValue="Tanggal Selesai Event"
                      className="text-base font-medium flex items-center gap-2"
                      as={Label}
                    >
                      <Calendar className="w-4 h-4" />
                    </EditableText>
                    <Input
                      className="h-12 cursor-pointer"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          endDate: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setCurrentStep(3)}
                    className="flex-1 h-14 text-lg font-semibold bg-muted text-muted-foreground rounded-lg flex items-center justify-center"
                    disabled={isLoading}
                  >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Kembali
                  </button>
                  <button
                    onClick={handleStep2Submit}
                    className="flex-1 h-14 text-lg font-semibold bg-primary text-primary-foreground rounded-lg flex items-center justify-center"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Memproses Pesanan...
                      </>
                    ) : (
                      "Pesan Tiket"
                    )}
                  </button>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-8">
                <div className="text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-6">
                    <Check className="w-10 h-10 text-white" />
                  </div>
                  <EditableText
                    id="success-title"
                    defaultValue="Pemesanan Berhasil!"
                    className="text-3xl font-bold text-foreground mb-4"
                    as="h3"
                  />
                  <EditableText
                    id="success-description"
                    defaultValue="Tiket Anda telah berhasil dipesan. Berikut adalah detail pemesanan:"
                    className="text-lg text-muted-foreground"
                    as="p"
                  />
                </div>

                <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
                  <CardHeader>
                    <EditableText
                      id="order-details-title"
                      defaultValue="Detail Pemesanan"
                      className="text-2xl"
                      as={CardTitle}
                    />
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {bookingResult && (
                      <>
                        <div className="flex justify-between text-lg">
                          <span>ID Pesanan:</span>
                          <span className="font-semibold">
                            {bookingResult.ticketId}
                          </span>
                        </div>
                        <div className="flex justify-between text-lg">
                          <span>Order ID:</span>
                          <span className="font-semibold">
                            #{bookingResult.orderId}
                          </span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between text-lg">
                      <span>Jenis Tiket:</span>
                      <span className="font-semibold">
                        {formData.ticketType?.displayText}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg">
                      <span>Kategori:</span>
                      <span className="font-semibold">
                        {formData.category === "single"
                          ? "Single Ticket"
                          : formData.category === "group"
                          ? "Group Ticket"
                          : "Bundle"}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg">
                      <span>Jumlah Tiket:</span>
                      <span className="font-semibold">
                        {bookingResult
                          ? bookingResult.ticketCount
                          : formData.participants.length}
                      </span>
                    </div>
                    <div className="flex justify-between text-lg">
                      <span>Tanggal Event:</span>
                      <span className="font-semibold">
                        {formData.startDate} - {formData.endDate}
                        {bookingResult && ` (${bookingResult.days} hari)`}
                      </span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-2xl font-bold text-primary">
                      <span>Total Harga:</span>
                      <span>
                        Rp{" "}
                        {(bookingResult
                          ? bookingResult.totalPrice
                          : totalPrice
                        ).toLocaleString("id-ID")}
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {formData.participants.map((participant, index) => (
                  <Card key={index} className="border-2 border-muted/50">
                    <CardHeader className="bg-muted/30">
                      <CardTitle className="flex items-center justify-between text-xl">
                        <span>
                          {formData.participants.length > 1
                            ? `Tiket ${index + 1}`
                            : "Tiket Anda"}
                        </span>
                        <Badge variant="outline" className="text-lg px-3 py-1">
                          {/* <div ref={qrRef}>
                            <QRCode
                              value={`http://localhost:3001/api/checkin?tiketCode=${1}`}
                              size={140}
                              logoImage="/bni-asset.png"
                              logoWidth={45}
                              removeQrCodeBehindLogo={true}
                            />
                          </div> */}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="grid md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <span className="text-muted-foreground text-sm">
                            Nama:
                          </span>
                          <p className="font-semibold text-lg">
                            {participant.fullName}
                          </p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">
                            Email:
                          </span>
                          <p className="font-semibold text-lg">
                            {participant.email}
                          </p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">
                            Telepon:
                          </span>
                          <p className="font-semibold text-lg">
                            {participant.phone}
                          </p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">
                            Usia:
                          </span>
                          <p className="font-semibold text-lg">
                            {participant.age} tahun
                          </p>
                        </div>
                      </div>

                      <div className="bg-white p-6 rounded-lg border-2 border-dashed border-muted text-center">
                        <div className="font-mono text-sm mb-4 text-muted-foreground">
                          <EditableText
                            id="qr-festival-name"
                            defaultValue="FESTIVAL KULINER NUSANTARA 2024"
                            className=""
                            as="span"
                          />
                        </div>

                        <div className="inline-block p-4 bg-white border-2 border-foreground">
                          {/* <div className="grid grid-cols-8 gap-1 w-32 h-32">
                            <div className="w-48 h-48 bg-white border-2 border-gray-300 rounded-lg flex items-center justify-center">
                              <div ref={qrRef}>
                                <QRCode
                                  value={`http://localhost:3001/api/checkin?tiketCode=${1}`}
                                  size={140}
                                  logoImage="/bni-asset.png"
                                  logoWidth={45}
                                  removeQrCodeBehindLogo={true}
                                />
                              </div>
                            </div>
                          </div> */}
                          <div ref={qrRef}>
                            <QRCode
                              // value={`http://68.183.45.153:3001/checkins?tiketCode=${1}`}
                              value={`{"ticket_detail_id": ${ticketDetailId}}`}
                              size={200}
                              logoImage="/bni-asset.png"
                              logoWidth={35}
                              removeQrCodeBehindLogo={true}
                            />
                          </div>
                        </div>

                        {/* <div className="font-mono text-lg font-bold mt-4">
                          <div ref={qrRef}>
                            <QRCode
                              value={`http://localhost:3001/api/checkin?tiketCode=${1}`}
                              size={140}
                              logoImage="/bni-asset.png"
                              logoWidth={45}
                              removeQrCodeBehindLogo={true}
                            />
                          </div>
                        </div> */}
                        <div className="text-sm text-muted-foreground mt-2">
                          Harga: Rp{" "}
                          {(
                            participant.ticketType?.price || 0 * calculateDays()
                          ).toLocaleString("id-ID")}{" "}
                          × {calculateDays()} hari
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                <div className="text-center space-y-4">
                  <div className="text-muted-foreground">
                    <EditableText
                      id="email-sent-text"
                      defaultValue="Tiket elektronik telah dikirim ke email Anda."
                      className="text-lg"
                      as="p"
                    />
                    <EditableText
                      id="qr-instruction-text"
                      defaultValue="Tunjukkan QR code ini saat memasuki venue."
                      className="text-lg"
                      as="p"
                    />
                  </div>

                  <button
                    onClick={resetForm}
                    className="h-14 text-lg font-semibold px-8 bg-transparent border-2 border-primary text-primary rounded-lg"
                  >
                    Pesan Tiket Lagi
                  </button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
