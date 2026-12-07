import PanelTienda from "@/components/admin/PanelTienda";

export const metadata = { title:"Administración · Con Amor de Mamá Sur" };

export default async function AdminPage({ searchParams }: {searchParams:Promise<{tab?:string}>}) {
  const { tab } = await searchParams;
  return <PanelTienda tab={tab === "productos" || tab === "inventario" || tab === "configuracion" ? tab : "resumen"}/>;
}
