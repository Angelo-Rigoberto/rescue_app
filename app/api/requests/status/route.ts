import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

type StatusBody = {
  id: number
  status: "PENDING" | "IN_PROGRESS" | "RESOLVED"
}

export async function PATCH(req: NextRequest) {
  try {
    const body: StatusBody = await req.json()
    const { id, status } = body

    if (!id || !status) {
      return NextResponse.json(
        { error: "ID e status são obrigatórios" },
        { status: 400 }
      )
    }

    // Atualiza o status da request
    const updated = await prisma.request.update({
      where: { id },
      data: { status },
    })

    return NextResponse.json({ request: updated }, { status: 200 })
  } catch (error) {
    console.error("Erro ao atualizar status da request:", error)
    return NextResponse.json(
      { error: "Erro ao atualizar status" },
      { status: 500 }
    )
  }
}
