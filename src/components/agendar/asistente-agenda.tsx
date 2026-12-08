"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import { formatearFechaLarga } from "@/lib/fechas";
import type { Servicio } from "@/types/db";
import { PasoDatos } from "./paso-datos";
import { PasoFecha } from "./paso-fecha";
import { PasoHora } from "./paso-hora";
import { PasoServicio } from "./paso-servicio";
import { Progreso } from "./progreso";

type Props = {
  servicios: Servicio[];
  hoy: string;
  diasMaximos: number;
  diasAbiertos: number[];
  diasSinLugar: string[];
};

type Paso = 1 | 2 | 3 | 4;

const TITULOS: Record<Paso, string> = {
  1: "Elige tu servicio",
  2: "Elige el día",
  3: "Elige la hora",
  4: "Tus datos",
};

/** Asistente de 4 pasos: servicio → día → hora → datos. */
export function AsistenteAgenda({ servicios, hoy, diasMaximos, diasAbiertos, diasSinLugar }: Props) {
  const [paso, setPaso] = useState<Paso>(1);
  const [servicio, setServicio] = useState<Servicio | null>(null);
  const [fecha, setFecha] = useState<string | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [horas, setHoras] = useState<string[] | null>(null);
  const [errorHoras, setErrorHoras] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const consulta = useRef(0); // ignora respuestas viejas si el cliente cambia rápido de día
  const titulo = useRef<HTMLHeadingElement>(null);
  const primerRender = useRef(true);

  // Al cambiar de paso, mueve el foco al título (lectores de pantalla y teclado).
  useEffect(() => {
    if (primerRender.current) {
      primerRender.current = false;
      return;
    }
    titulo.current?.focus();
  }, [paso]);

  async function cargarHoras(s: Servicio, f: string) {
    const id = ++consulta.current;
    setHoras(null);
    setErrorHoras(null);
    try {
      const res = await fetch(`/api/disponibilidad?servicio=${s.id}&fecha=${f}`);
      const datos = await res.json();
      if (id !== consulta.current) return;
      if (!res.ok) throw new Error(datos.error);
      setHoras(datos.horas);
    } catch (e) {
      if (id !== consulta.current) return;
      setErrorHoras(e instanceof Error && e.message ? e.message : "No pudimos cargar los horarios.");
    }
  }

  function elegirServicio(s: Servicio) {
    if (s.id !== servicio?.id) {
      setFecha(null);
      setHora(null);
    }
    setServicio(s);
    setAviso(null);
    setPaso(2);
  }

  function elegirFecha(f: string) {
    setFecha(f);
    setHora(null);
    setAviso(null);
    setPaso(3);
    if (servicio) void cargarHoras(servicio, f);
  }

  function elegirHora(h: string) {
    setHora(h);
    setAviso(null);
    setPaso(4);
  }

  function horarioOcupado(mensaje: string) {
    setAviso(mensaje);
    setHora(null);
    setPaso(3);
    if (servicio && fecha) void cargarHoras(servicio, fecha);
  }

  const atras = () => setPaso((p) => (p > 1 ? ((p - 1) as Paso) : p));

  return (
    <div>
      <Progreso paso={paso} />

      <div className="mb-6 flex items-center gap-2">
        {paso > 1 && (
          <button
            type="button"
            onClick={atras}
            className="-ml-2 rounded-md p-2 text-muted-foreground hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            aria-label="Paso anterior"
          >
            <ChevronLeft className="size-5" />
          </button>
        )}
        <div>
          <h2 ref={titulo} tabIndex={-1} className="text-2xl font-bold outline-none">
            {TITULOS[paso]}
          </h2>
          {paso === 3 && fecha && (
            <p className="text-sm text-muted-foreground">
              {servicio?.nombre} · {formatearFechaLarga(fecha)}
            </p>
          )}
        </div>
      </div>

      {aviso && (
        <p role="alert" className="mb-4 rounded-lg border border-primary/40 bg-primary/10 p-3 text-sm">
          {aviso}
        </p>
      )}

      {paso === 1 && (
        <PasoServicio servicios={servicios} seleccionado={servicio?.id ?? null} onElegir={elegirServicio} />
      )}

      {paso === 2 && (
        <PasoFecha
          hoy={hoy}
          diasMaximos={diasMaximos}
          diasAbiertos={diasAbiertos}
          diasSinLugar={diasSinLugar}
          seleccionada={fecha}
          onElegir={elegirFecha}
        />
      )}

      {paso === 3 && servicio && fecha && (
        <PasoHora
          horas={horas}
          error={errorHoras}
          seleccionada={hora}
          onElegir={elegirHora}
          onReintentar={() => cargarHoras(servicio, fecha)}
          onCambiarDia={() => setPaso(2)}
        />
      )}

      {paso === 4 && servicio && fecha && hora && (
        <PasoDatos servicio={servicio} fecha={fecha} hora={hora} onHorarioOcupado={horarioOcupado} />
      )}
    </div>
  );
}
