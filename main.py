import os
import groq
from dotenv import load_dotenv

load_dotenv()

client = groq.Groq(api_key=os.getenv("GROQ_API_KEY"))

def ask(system, user):
    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": user}
        ],
        temperature=0.7,
        max_tokens=4000
    )
    return response.choices[0].message.content

def build_app(user_request):
    print("\n[1/5] Team Leader analiz ediyor...")
    plan = ask("Sen deneyimli bir proje yoneticisisin.", f"Proje plani olustur: {user_request}")
    print(plan[:200])

    print("\n[2/5] Engineer kod yazıyor...")
    code = ask("Sen full-stack yazilim muhendisisin. Sadece calisir HTML+CSS+JS kodu uret, baska hicbir sey yazma.", f"Su uygulamayi tek HTML dosyasinda yaz (inline CSS ve JS): {user_request}")

    with open("output.html", "w", encoding="utf-8") as f:
        f.write(code)

    print("\n✅ TAMAMLANDI! output.html kaydedildi.")
    print("Acmak icin: start output.html")

if __name__ == "__main__":
    print("🚀 MyAtoms AI Sistem")
    print("=" * 40)
    user_input = input("Ne insa etmek istiyorsun? ")
    build_app(user_input)
    
