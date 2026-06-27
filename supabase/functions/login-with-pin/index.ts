// Autentica a un estudiante usando nombre + PIN
// Busca el perfil por full_name, verifica el PIN hash y devuelve una sesión
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function verifyPin(pin: string, stored: string): Promise<boolean> {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [saltHex, hashHex] = parts;
  const salt = new Uint8Array(saltHex.match(/.{2}/g)!.map((b) => parseInt(b, 16)));
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw", encoder.encode(pin), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMaterial, 256
  );
  const computedHex = Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return computedHex === hashHex;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { full_name, pin } = await req.json();

    if (!full_name || !pin) {
      return new Response(JSON.stringify({ error: "Nombre y PIN requeridos" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: profiles, error: profileErr } = await supabase
      .from("profiles")
      .select("id, pin_hash")
      .eq("full_name", full_name)
      .not("pin_hash", "is", null);

    if (profileErr || !profiles || profiles.length === 0) {
      return new Response(JSON.stringify({ error: "Estudiante no encontrado" }), {
        status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (profiles.length > 1) {
      return new Response(JSON.stringify({ error: "Hay varios estudiantes con ese nombre. Contacta al docente." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const profile = profiles[0];
    const valid = await verifyPin(pin, profile.pin_hash);

    if (!valid) {
      return new Response(JSON.stringify({ error: "PIN incorrecto" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: userData, error: userErr } = await supabase.auth.admin.getUserById(profile.id);
    if (userErr || !userData) {
      return new Response(JSON.stringify({ error: "Error al obtener usuario" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const email = userData.user.email!;
    const tempPassword = userData.user.user_metadata?.temp_password;

    if (!tempPassword) {
      return new Response(JSON.stringify({ error: "Error de configuración de cuenta" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
      email,
      password: tempPassword,
    });

    if (signInErr) {
      return new Response(JSON.stringify({ error: "Error al iniciar sesión" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({
      success: true,
      access_token: signInData.session?.access_token,
      refresh_token: signInData.session?.refresh_token,
      user: signInData.user,
    }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
