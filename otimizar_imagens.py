import os
from PIL import Image, ImageOps

PASTA_ALVO = "."
LARGURA_MAXIMA = 900  # ideal para cards/capas de portfólio
QUALIDADE_WEBP = 80

# Lista das capas pesadas (ou deixe vazio [] para converter todos os PNGs maiores que 300 KB)
TAMANHO_MIN_KB = 300


def otimizar_para_webp():
  total_antes = 0
  total_depois = 0
  convertidos = 0

  for raiz, _, arquivos in os.walk(PASTA_ALVO):
    if ".git" in raiz:
      continue

    for arquivo in arquivos:
      ext = os.path.splitext(arquivo)[1].lower()
      if ext != ".png":
        continue

      caminho = os.path.join(raiz, arquivo)
      tamanho_antes = os.path.getsize(caminho)

      # Só converte PNGs maiores que 300 KB (evita mexer em favicons/logos pequenos)
      if tamanho_antes / 1024 < TAMANHO_MIN_KB:
        continue

      total_antes += tamanho_antes

      try:
        with Image.open(caminho) as img:
          img = ImageOps.exif_transpose(img)

          if img.width > LARGURA_MAXIMA:
            proporcao = LARGURA_MAXIMA / float(img.width)
            nova_altura = int(float(img.height) * proporcao)
            img = img.resize(
                (LARGURA_MAXIMA, nova_altura), Image.Resampling.LANCZOS
            )

          novo_caminho = os.path.splitext(caminho)[0] + ".webp"
          img.save(novo_caminho, "WEBP", quality=QUALIDADE_WEBP, method=6)

        tamanho_depois = os.path.getsize(novo_caminho)
        total_depois += tamanho_depois
        convertidos += 1
        print(
            f"[OK] {arquivo}: {tamanho_antes/1024:.0f} KB ->"
            f" {os.path.basename(novo_caminho)}: {tamanho_depois/1024:.0f} KB"
        )

      except Exception as e:
        print(f"[ERRO] {arquivo}: {e}")
        total_depois += tamanho_antes

  economia_mb = (total_antes - total_depois) / (1024 * 1024)
  print("\n--- Resumo ---")
  print(f"PNGs convertidos para WebP: {convertidos}")
  print(f"Tamanho inicial: {total_antes / (1024 * 1024):.2f} MB")
  print(f"Tamanho final:   {total_depois / (1024 * 1024):.2f} MB")
  print(f"Espaço reduzido: {economia_mb:.2f} MB")


if __name__ == "__main__":
  otimizar_para_webp()