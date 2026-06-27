import { useState } from "react";
import { Gem, Shield, Zap, Gift, Clock, Star, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface StoreViewProps {
  gems: number;
  onBuy: (item: string, cost: number) => void;
}

const SHOP_ITEMS = [
  { id: "streak_freeze", name: "Protector de racha", desc: "Mantén tu racha aunque olvides jugar un día", cost: 200, icon: "🛡️", color: "#1CB0F6", bg: "#D4F0FD" },
  { id: "xp_boost_15", name: "Impulso XP 15 min", desc: "Gana el doble de XP durante 15 minutos", cost: 100, icon: "⚡", color: "#FFC800", bg: "#FFF4CC" },
  { id: "xp_boost_30", name: "Impulso XP 30 min", desc: "Gana el doble de XP durante 30 minutos", cost: 150, icon: "🚀", color: "#58CC02", bg: "#E5F5D6" },
  { id: "heart_refill", name: "Recargar corazones", desc: "Recupera todos tus corazones al instante", cost: 100, icon: "❤️", color: "#FF4B4B", bg: "#FFD6D6" },
  { id: "timer_freeze", name: "Pausar tiempo", desc: "Detén el temporizador por 30 segundos en un juego", cost: 75, icon: "⏸️", color: "#CE82FF", bg: "#F0E6FF" },
  { id: "double_stars", name: "Doble estrellas", desc: "Gana el doble de estrellas en tu próximo juego", cost: 120, icon: "⭐", color: "#FFC800", bg: "#FFF4CC" },
];

const FREE_CHESTS = [
  { day: 1, icon: "📦", items: "50 XP + 10 gemas" },
  { day: 2, icon: "📦", items: "30 XP" },
  { day: 3, icon: "📦", items: "80 XP + 15 gemas" },
  { day: 4, icon: "📦", items: "40 XP" },
  { day: 5, icon: "📦", items: "100 XP + 25 gemas + Protector" },
  { day: 6, icon: "📦", items: "60 XP" },
  { day: 7, icon: "🎁", items: "200 XP + 50 gemas + Impulso" },
];

export const StoreView = ({ gems, onBuy }: StoreViewProps) => {
  const [bought, setBought] = useState<Set<string>>(new Set());
  const [claimedChest, setClaimedChest] = useState(2);
  const [justBought, setJustBought] = useState<string | null>(null);

  const handleBuy = (id: string, cost: number) => {
    if (gems < cost || bought.has(id)) return;
    onBuy(id, cost);
    setBought(new Set([...bought, id]));
    setJustBought(id);
    setTimeout(() => setJustBought(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">

      <div className="bg-gradient-to-br from-[#6B3FA0] to-[#9B59B6] rounded-3xl p-6 text-white shadow-[0_8px_30px_rgba(107,63,160,0.3)]">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-extrabold">Tienda</h2>
          <div className="flex items-center gap-2 bg-white/20 rounded-full px-4 py-2">
            <Gem className="h-5 w-5 text-[#1CB0F6]" />
            <span className="font-extrabold">{gems}</span>
          </div>
        </div>
        <p className="text-sm opacity-80">Gana gemas jugando y canjéalas por potenciadores. Todo sin pagar.</p>
      </div>

      <div className="bg-white rounded-3xl border-2 border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Gift className="h-5 w-5 text-[#FFC800]" />
          <h3 className="font-extrabold text-sm text-gray-400 uppercase tracking-wider">Cofre gratis diario</h3>
        </div>
        <div className="grid grid-cols-7 gap-2 mb-4">
          {FREE_CHESTS.map((c, i) => {
            const unlocked = i <= claimedChest;
            const isToday = i === claimedChest + 1;
            return (
              <div key={i} className="text-center">
                <div className={cn(
                  "h-12 w-12 rounded-xl flex items-center justify-center text-xl mx-auto transition-all cursor-pointer",
                  unlocked ? "bg-[#FFC800]/20 border-2 border-[#FFC800]" :
                  isToday ? "bg-[#E5F5D6] border-2 border-[#58CC02] animate-pulse" :
                  "bg-gray-100 border-2 border-gray-200"
                )}>
                  {unlocked ? "✓" : isToday ? c.icon : "🔒"}
                </div>
                <div className="text-[9px] text-gray-400 mt-1 font-bold">Día {c.day}</div>
              </div>
            );
          })}
        </div>
        {claimedChest < 6 && (
          <Button onClick={() => setClaimedChest(claimedChest + 1)}
            className="w-full bg-[#FFC800] hover:bg-[#E6B400] text-[#1A1A2E] font-extrabold py-5 rounded-xl shadow-[0_4px_0_0_#CC9A00] active:translate-y-1 active:shadow-none transition-all">
            <Gift className="h-5 w-5 mr-2" /> Reclamar cofre gratis
          </Button>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {SHOP_ITEMS.map((item) => {
          const isBought = bought.has(item.id);
          return (
            <div key={item.id} className={cn(
              "bg-white rounded-3xl border-2 p-5 transition-all",
              isBought ? "border-[#58CC02] bg-[#E5F5D6]" : "border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.06)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.1)]"
            )}>
              <div className="flex items-start gap-3 mb-3">
                <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center text-2xl", item.bg)}>
                  {item.icon}
                </div>
                <div className="flex-1">
                  <h4 className={cn("font-extrabold", isBought ? "text-[#58CC02]" : "text-[#1A1A2E]")}>{item.name}</h4>
                  <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
                </div>
              </div>
              <Button onClick={() => handleBuy(item.id, item.cost)}
                disabled={isBought || gems < item.cost}
                className={cn(
                  "w-full font-extrabold text-sm py-3 rounded-xl transition-all",
                  isBought ? "bg-[#58CC02] text-white" :
                  "bg-[#1CB0F6] hover:bg-[#0D8EC4] text-white shadow-[0_3px_0_0_#0D8EC4] active:translate-y-1 active:shadow-none"
                )}>
                {isBought ? "✓ Adquirido" : `Comprar · ${item.cost} 💎`}
              </Button>
            </div>
          );
        })}
      </div>

      {justBought && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#58CC02] text-white font-extrabold px-8 py-4 rounded-2xl shadow-[0_8px_30px_rgba(88,204,2,0.4)] animate-bounce-in z-50">
          <Sparkles className="h-5 w-5 inline mr-2" />¡Artículo adquirido!
        </div>
      )}
    </div>
  );
};
