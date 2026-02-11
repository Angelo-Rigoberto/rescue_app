'use client';

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, MapPin } from "lucide-react"; // Opcional: para ícones bacanas
import { apiClient } from "@/lib/api";

const actions = [
  { title: "Acidentes", value: "ACCIDENT", bgColor: "bg-red-500", hColor: "hover:bg-red-700" },
  { title: "Emergência", value: "EMERGENCY", bgColor: "bg-green-500", hColor: "hover:bg-green-700" },
  { title: "Avaria", value: "BREAKDOWN", bgColor: "bg-yellow-500", hColor: "hover:bg-yellow-700" },
];

export default function Page() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [situation, setSituation] = useState<string | null>(null);

  const handleGetLocation = async (tipo: string) => {
    setLoading(true);
    setError(null);

    if (!navigator.geolocation) {
      setError("Geolocalização não suportada.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const currentCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        }
        setCoords(currentCoords)
        setSituation(tipo)

        const payload = {
          title: `Alerta de ${tipo === "ACCIDENT" ? "Acidente" : tipo === "EMERGENCY" ? "Emergência" : "Avaria"}`,
          lat: currentCoords.lat.toString(),
          long: currentCoords.lng.toString(),
          type: tipo
        }

        try {
          const response = await apiClient.post("/requests", payload)
          console.log("Request salva:", response.data)
        } catch (error) {
          console.error("Erro ao conectar com o backend:", error)
          setError("Erro ao salvar alerta")
        }

        setLoading(false)
      },
      (err) => {
        setError("Permissão negada ou erro ao obter local.")
        setLoading(false)
      }
    );
  };

  return (
    <Card className="m-4 max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Informe sua situação</CardTitle>
        <CardDescription>Permita-nos ajudá-lo com sua localização</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex w-full items-center justify-center flex-col p-2 gap-4">
          {actions.map((action) => (
            <Button
              key={action.title}
              onClick={() => handleGetLocation(action.value)}
              disabled={loading}
              className={`w-full text-white font-bold py-6 ${action.bgColor} ${action.hColor} transition-colors`}
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {action.title}
            </Button>
          ))}
        </div>

        {/* Exibição do Resultado */}
        {(coords || error) && (
          <div className="mt-6 p-4 border rounded-md bg-slate-50 animate-in fade-in slide-in-from-top-2">
            {error ? (
              <p className="text-red-500 text-sm font-medium">{error}</p>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-700 font-semibold">
                  <MapPin size={18} />
                  <span>Localização Capturada:</span>
                </div>
                <p className="text-xs text-slate-500 font-mono">
                  Lat: {coords?.lat.toFixed(6)} <br />
                  Lng: {coords?.lng.toFixed(6)} <br />
                  situação: {situation=="ACCIDENT" ? "Acidente" : situation=="EMERGENCY" ? "Emergência" : "Avaria"}
                </p>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}