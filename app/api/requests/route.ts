import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const monthNames = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez"
];

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {title, lat, long, type } = body;

        if(!title || !lat || !long || !type) {
            return NextResponse.json({error: "Campos obrigatórios ausentes"}, {status: 400});
        }

        const newRequest = await prisma.request.create({
            data: {
                title,
                lat,
                long,
                type
            },
        });
        return NextResponse.json({request: newRequest}, {status: 201});
    } catch (error) {
        console.error("Erro ao enviar solicitação:", error);
        return NextResponse.json({error: "Erro ao enviar solicitação"}, {status: 500});        
    }
}

export async function GET(req: NextRequest){
    try {
        const requests = await prisma.request.findMany({
            orderBy: {
                created_at: "desc",
            },
        });
        const grouped = await prisma.request.groupBy({
            by: ['type'],
            _count: {id: true},
            orderBy: {_count: {
                id: "asc",
            }}});
            /////////////////
            const rawChartData = await prisma.$queryRaw<
                { month: string; value: number }[]
                >`SELECT strftime('%Y-%m', created_at) AS month, COUNT(id) AS value FROM request GROUP BY strftime('%Y-%m', created_at) ORDER BY month ASC;`

                const chartData = rawChartData.map(item => {
                const [year, month] = item.month.split("-") // ["2026", "02"]
                return {
                    month: monthNames[Number(month) - 1], // "Fev"
                    value: Number(item.value) // caso seja BigInt
                }
            });
            //formatar resposta para o frontend
            const result = grouped.map(group => ({
                title: group.type === "ACCIDENT" ? "Acidentes" : group.type === "EMERGENCY" ? "Emergências" : "Avarias",
                value: group._count.id,
                average: 0,
            }));
            //Geral
            const all = {
                title: "Todas as solicitações",
                value: requests.length,
                average: 0,
            }
            console.log("Dados dashboard:", {requests, cardSection: result, general: all, chart: chartData});
        return NextResponse.json({
            data: requests.map(r => ({
                ...r,
                id: Number(r.id), // <- converte BigInt para Number
            })),
            general: { ...all },
            cardSection: result.map(r => ({ ...r, value: Number(r.value) })), // se value vier BigInt
            chart: chartData.map(c => ({ ...c, value: Number(c.value) })),
            }, { status: 200 })
    } catch (error) {
        console.error("Erro ao buscar solicitações:", error);
        return NextResponse.json({error: "Erro ao buscar solicitações"}, {status: 500});
    }
}