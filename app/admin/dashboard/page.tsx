'use client'
import { AppSidebar } from "@/components/app-sidebar"
import { DashboardChart } from "@/components/chart-area-interactive"
import { DataTable } from "@/components/data-table"
import { SectionCards } from "@/components/section-cards"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { useEffect, useState } from "react"
import { apiClient } from "@/lib/api"


type RequestSchema = {
    id: number,
    title: string,
    type: "ACCIDENT" | "EMERGENCY" | "BREAKDOWN",
    created_at: string,
    lat: string,
    long: string,
    status: "PENDING" | "IN_PROGRESS" | "RESOLVED"
  }

export default function Page() {
  const [data, setData] = useState<RequestSchema[]>([]);
  const [cardSection, setCardSection] = useState<{title: string, value: number, average: number}[]>([]);
  const [generalRequest, setGeralRequest] = useState<{title: string, value: number, average: number}>({title: "", value: 0, average: 0});
  const [chartData, setChartData] = useState<{month: string; value: number}[]>([]);
  useEffect(()=> {
    async function fetchData(){
      const res = await apiClient.get('/requests');
      setData(res.data['data']);
      setCardSection(res.data['cardSection']);
      setGeralRequest(res.data['general']);
      setChartData(res.data['chart']);
      console.log(res.data['chart']);
    }
    fetchData()
  }, [])
  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <SectionCards general={generalRequest} data={cardSection}/>
              <div className="px-4 lg:px-6">
                <DashboardChart data={chartData}/>
              </div>
              <DataTable data={data} />
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
