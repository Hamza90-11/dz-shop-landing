
export async function onRequestPost({ request, env }) {
  const headers = {
    "content-type": "application/json; charset=utf-8"
  };

  try {
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
      return new Response(JSON.stringify({
        error: "إعدادات تيليجرام غير مكتملة"
      }), { status: 500, headers });
    }

    const d = await request.json();
    const required = ["name", "phone", "wilaya", "commune", "color", "size", "qty"];

    if (required.some(k => !String(d[k] ?? "").trim())) {
      return new Response(JSON.stringify({
        error: "يرجى إكمال جميع المعلومات"
      }), { status: 400, headers });
    }

    const qty = Number(d.qty);

    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      return new Response(JSON.stringify({
        error: "الكمية غير صحيحة"
      }), { status: 400, headers });
    }

    const total = Math.floor(qty / 2) * 3000 + (qty % 2) * 1700;

    const clean = s => String(s).replace(/[<>]/g, "").slice(0, 120);

    const message = [
      "🛍️ طلب جديد - DZ SHOP",
      "━━━━━━━━━━━━",
      `👤 الاسم: ${clean(d.name)}`,
      `📞 الهاتف: ${clean(d.phone)}`,
      `📍 الولاية: ${clean(d.wilaya)}`,
      `🏘️ البلدية: ${clean(d.commune)}`,
      `🎨 اللون: ${clean(d.color)}`,
      `📏 المقاس: ${clean(d.size)}`,
      `🔢 الكمية: ${qty}`,
      `💰 المبلغ: ${total} دج`
    ].join("\n");

    const response = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: message
        })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      throw new Error("Telegram error");
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers
    });

  } catch (error) {
    return new Response(JSON.stringify({
      error: "تعذر إرسال الطلب، حاول مجدداً"
    }), { status: 500, headers });
  }
}
