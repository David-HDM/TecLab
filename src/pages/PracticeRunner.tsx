import { Link, useParams } from "react-router";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import PageContainer from "../components/layout/PageContainer";
import type { Practice } from "../types/practice";
import { api } from "../api/catalog";
import DslPractice from "../components/practices/DslPractice";
import SshPractice from "../components/practices/SshPractice";
import ProxmoxPractice from "../components/practices/ProxmoxPractice";

const views: Record<string, ComponentType<{ practice: Practice }>> = {
  dsl: DslPractice,
  ssh: SshPractice,
  proxmox: ProxmoxPractice,
};

const practiceConcepts: Record<string, ReactNode> = {
  dsl: (
    <>
      <p>
        <strong>DSL (Digital Subscriber Line)</strong> es una tecnología de acceso a Internet que
        transmite datos digitales a través de líneas telefónicas de cobre. El módem convierte la
        señal para conectar la red local con el proveedor de servicios de Internet (ISP).
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5">
        <li>
          <strong>DSLAM:</strong> equipo del ISP que concentra las conexiones DSL de varios clientes.
        </li>
        <li>
          <strong>DHCP:</strong> protocolo que permite al router obtener automáticamente una
          dirección IP y otros parámetros de red del proveedor.
        </li>
        <li>
          <strong>Ruta por defecto:</strong> indica a dónde enviar el tráfico cuyo destino no está
          en una red local conocida.
        </li>
      </ul>
    </>
  ),
  ssh: (
    <>
      <p>
        <strong>SSH (Secure Shell)</strong> es un protocolo cifrado para administrar equipos de
        forma remota mediante una terminal. En esta práctica, un cliente se conecta al servidor
        Ubuntu con OpenSSH usando la dirección IP de la máquina virtual.
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5">
        <li>
          <strong>OpenSSH Server:</strong> servicio que recibe y administra conexiones SSH.
        </li>
        <li>
          <strong>Puerto 22/TCP:</strong> puerto estándar utilizado por SSH.
        </li>
        <li>
          <strong>UFW:</strong> firewall de Ubuntu; debe permitir SSH antes de activarse para evitar
          bloquear la conexión remota.
        </li>
      </ul>
    </>
  ),
  proxmox: (
    <>
      <p>
        <strong>Proxmox VE</strong> es una plataforma de virtualización que permite crear y
        administrar máquinas virtuales y contenedores desde un servidor. Sus interfaces de red
        pueden conectarse mediante puentes virtuales, como <code>vmbr0</code>, para comunicar las
        máquinas virtuales con la red física.
      </p>
      <ul className="mt-3 list-disc space-y-1 pl-5">
        <li>
          <strong>Puente de red:</strong> conecta las interfaces virtuales de las máquinas con una
          interfaz física o con otra red virtual.
        </li>
        <li>
          <strong>Enrutamiento:</strong> el router Cisco conecta la red LAN de las máquinas
          virtuales con la red WAN y su puerta de enlace.
        </li>
        <li>
          <strong>NAT/PAT:</strong> permite que varias máquinas de la red privada compartan la
          dirección de la interfaz WAN para acceder a Internet.
        </li>
        <li>
          <strong>ACL:</strong> lista de control de acceso que identifica qué direcciones de la LAN
          pueden utilizar la traducción NAT.
        </li>
      </ul>
    </>
  ),
};

// Carga el simulador según el identificador de práctica y controla pantalla completa.
export default function PracticeRunner() {
  const { labId, topicId, practiceId } = useParams();

  // Estado de carga de la práctica.
  const [practice, setPractice] = useState<Practice | null>(null);
  const [loading, setLoading] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Recupera la práctica cuando cambia el identificador de ruta.
  useEffect(() => {
    if (!practiceId) return;

    setLoading(true);
    api.getPractice(practiceId)
      .then((data) => {
        setPractice(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [practiceId]);

  useEffect(() => {
    const onChange = () =>
      setIsFullscreen(document.fullscreenElement === containerRef.current);

    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await containerRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("No se pudo entrar a pantalla completa:", err);
    }
  };

  // Estado de espera mientras responde la API.
  if (loading) {
    return (
      <PageContainer>
        <p className="text-gray-600">Cargando práctica...</p>
      </PageContainer>
    );
  }

  // Evita renderizar una práctica sin un simulador registrado.
  const View = practice ? views[practice.id] : undefined;

  if (!practice || !View) {
    return (
      <PageContainer>
        <p className="text-gray-600">Práctica no encontrada.</p>
        <Link
          to={`/${labId}/${topicId}`}
          className="font-semibold text-blue-700 hover:underline"
        >
          Volver a Prácticas
        </Link>
      </PageContainer>
    );
  }

  return (
    <div
      ref={containerRef}
      className={isFullscreen ? "h-screen w-screen overflow-auto bg-white" : ""}
    >
      <PageContainer>
        <div className="flex items-center justify-between">
          <Link
            to={`/${labId}/${topicId}`}
            className="text-sm font-semibold text-blue-700 hover:underline"
          >
            ← Prácticas
          </Link>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
            className="rounded-lg border border-blue-600 p-2 hover:bg-blue-50"
            title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          >
            <img
              src={isFullscreen ? "/exit-full-screen.png" : "/full-screen.png"}
              alt={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
              className="h-5 w-5"
            />
          </button>
        </div>

        <h1 className="mt-2 text-2xl font-bold text-blue-900">{practice.titulo}</h1>
        <p className="mt-2 text-gray-600">{practice.descripcion}</p>

        {practiceConcepts[practice.id] && (
          <section
            aria-labelledby="practice-concepts-title"
            className="mt-6 rounded-lg border border-blue-100 bg-blue-50 p-5 text-sm leading-6 text-gray-700"
          >
            <h2 id="practice-concepts-title" className="text-lg font-semibold text-blue-900">
              Conceptos fundamentales
            </h2>
            <div className="mt-2">{practiceConcepts[practice.id]}</div>
          </section>
        )}

        <div className="mt-6">
          <View practice={practice} />
        </div>
      </PageContainer>
    </div>
  );
}