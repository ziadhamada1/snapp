
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import OpenAI from "openai";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// نقطة استقبال سؤال المستخدم
app.post("/ask", async (req, res) => {
  const userQuestion = req.body.question;

  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "انت شات بوت محترم وبترد بالعربي." },
        { role: "user", content: userQuestion }
      ]
    });

    const answer = completion.choices[0].message.content;
    res.json({ answer });

  } catch (error) {
    console.error(error);

    // التعامل مع أخطاء الكوتا و429
    if (error.code === "insufficient_quota") {
      res.json({ answer: "⚠ انتهت الكوتا المتاحة لديك في OpenAI، يرجى التحقق من حسابك." });
    } else if (error.status === 429) {
      res.json({ answer: "⚠ ضغط على الخادم كثير، حاول مرة أخرى بعد شوية." });
    } else {
      res.json({ answer: "⚠ حصل خطأ غير متوقع، جرّب مرة أخرى لاحقًا." });
    }
  }
});

app.listen(3000, () => console.log("🔥 Server running on port 3000"));
