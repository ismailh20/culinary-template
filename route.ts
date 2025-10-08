import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log("[v0] Booking request received:", body)

    const {
      name,
      email,
      phone,
      address,
      age,
      gender,
      ticketType,
      ticketQuantity,
      startDate,
      endDate,
      eventId = 3,
    } = body

    // Validate required fields
    if (
      !name ||
      !email ||
      !phone ||
      !address ||
      !age ||
      !gender ||
      !ticketType ||
      !ticketQuantity ||
      !startDate ||
      !endDate
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required fields",
        },
        { status: 400 },
      )
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseKey) {
      console.error("[v0] Missing Supabase credentials")
      return NextResponse.json(
        {
          success: false,
          error: "Database connection not configured",
        },
        { status: 500 },
      )
    }

    // Calculate number of days for pricing
    const start = new Date(startDate)
    const end = new Date(endDate)
    const daysDifference = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1 // +1 to include both start and end dates

    // Get ticket price from tickets table
    const ticketsResponse = await fetch(`${supabaseUrl}/rest/v1/tickets?event_id=eq.${eventId}&select=*`, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
      },
    })

    if (!ticketsResponse.ok) {
      console.error("[v0] Failed to fetch ticket data")
      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch ticket information",
        },
        { status: 500 },
      )
    }

    const ticketsData = await ticketsResponse.json()
    const selectedTicket = ticketsData.find(
      (ticket: any) => `${ticket.ticket_type} - Rp ${ticket.price.toLocaleString("id-ID")}` === ticketType,
    )

    if (!selectedTicket) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid ticket type selected",
        },
        { status: 400 },
      )
    }

    // Calculate total price: ticket price × quantity × number of days
    const totalPrice = selectedTicket.price * Number.parseInt(ticketQuantity) * daysDifference

    console.log("[v0] Pricing calculation:", {
      ticketPrice: selectedTicket.price,
      quantity: ticketQuantity,
      days: daysDifference,
      totalPrice,
    })

    // Step 1: Insert or get user
    let userId

    // Check if user already exists
    const existingUserResponse = await fetch(`${supabaseUrl}/rest/v1/users?email=eq.${email}&select=id`, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
      },
    })

    if (existingUserResponse.ok) {
      const existingUsers = await existingUserResponse.json()
      if (existingUsers.length > 0) {
        userId = existingUsers[0].id
        console.log("[v0] Using existing user:", userId)
      }
    }

    // If user doesn't exist, create new user
    if (!userId) {
      const userResponse = await fetch(`${supabaseUrl}/rest/v1/users`, {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          name,
          email,
          phone,
        }),
      })

      if (!userResponse.ok) {
        const errorText = await userResponse.text()
        console.error("[v0] Failed to create user:", errorText)
        return NextResponse.json(
          {
            success: false,
            error: "Failed to create user account",
          },
          { status: 500 },
        )
      }

      const userData = await userResponse.json()
      userId = userData[0].id
      console.log("[v0] Created new user:", userId)
    }

    // Step 2: Create order
    const orderResponse = await fetch(`${supabaseUrl}/rest/v1/orders`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        user_id: userId,
        event_id: eventId,
        status: "paid",
        quantity: Number.parseInt(ticketQuantity),
        price: totalPrice,
        order_date: new Date().toISOString(),
      }),
    })

    if (!orderResponse.ok) {
      const errorText = await orderResponse.text()
      console.error("[v0] Failed to create order:", errorText)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to create order",
        },
        { status: 500 },
      )
    }

    const orderData = await orderResponse.json()
    const orderId = orderData[0].id
    console.log("[v0] Created order:", orderId)

    // Step 3: Create ticket details
    const ticketDetailsResponse = await fetch(`${supabaseUrl}/rest/v1/ticket_details`, {
      method: "POST",
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({
        order_id: orderId,
        name,
        age: Number.parseInt(age),
        address,
        email,
        phone,
        gender,
        ticket_status: "valid",
        event_date: startDate,
      }),
    })

    if (!ticketDetailsResponse.ok) {
      const errorText = await ticketDetailsResponse.text()
      console.error("[v0] Failed to create ticket details:", errorText)
      return NextResponse.json(
        {
          success: false,
          error: "Failed to create ticket details",
        },
        { status: 500 },
      )
    }

    const ticketDetailsData = await ticketDetailsResponse.json()
    console.log("[v0] Created ticket details:", ticketDetailsData[0].id)

    // Return success response with booking details
    return NextResponse.json({
      success: true,
      data: {
        orderId,
        userId,
        ticketDetailsId: ticketDetailsData[0].id,
        totalPrice,
        days: daysDifference,
        ticketId: `JF2024-${orderId.toString().padStart(6, "0")}`,
      },
    })
  } catch (error) {
    console.error("[v0] Booking API error:", error)
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
