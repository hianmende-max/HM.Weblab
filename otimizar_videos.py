import os
import subprocess


PASTA_ALVO = "videos"
LARGURA_MAXIMA = 720  # 720px para vídeos verticais (Reels/Stories) fica leve e nítido
CRF = "28"  # 23 = mais qualidade/maior; 28 = ótimo equilíbrio; 30 = bem leve
REMOVER_AUDIO = (
    False  # True se os vídeos tocam mudos no site (economiza bastante tamanho)
)
EXTENSOES = (".mp4", ".mov", ".m4v", ".webm", ".mkv")


def otimizar_videos():
  total_antes = 0
  total_depois = 0
  processados = 0

  for raiz, _, arquivos in os.walk(PASTA_ALVO):
    if ".git" in raiz:
      continue

    for arquivo in arquivos:
      if not arquivo.lower().endswith(EXTENSOES):
        continue

      # Ignora arquivos já otimizados caso rode o script mais de uma vez
      if "_web.mp4" in arquivo:
        continue

      caminho_entrada = os.path.join(raiz, arquivo)
      nome_base = os.path.splitext(arquivo)[0]
      caminho_saida = os.path.join(raiz, f"{nome_base}_web.mp4")

      tamanho_antes = os.path.getsize(caminho_entrada)
      total_antes += tamanho_antes

      comando = [
          "ffmpeg",
          "-y",  # sobrescreve se já existir
          "-i",
          caminho_entrada,
          "-vf",
          f"scale='min({LARGURA_MAXIMA},iw)':-2",  # não aumenta se já for menor
          "-c:v",
          "libx264",
          "-pix_fmt",
          "yuv420p",  # garante compatibilidade com Safari/iPhone
          "-crf",
          CRF,
          "-preset",
          "fast",
          "-movflags",
          "+faststart",  # começa a tocar antes de baixar tudo
      ]

      if REMOVER_AUDIO:
        comando.append("-an")
      else:
        comando.extend(["-c:a", "aac", "-b:a", "96k"])

      comando.append(caminho_saida)

      print(f"Comprimindo: {arquivo}...")
      resultado = subprocess.run(
          comando, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
      )

      if resultado.returncode == 0 and os.path.exists(caminho_saida):
        tamanho_depois = os.path.getsize(caminho_saida)
        total_depois += tamanho_depois
        processados += 1
        print(
            f"[OK] {arquivo}: {tamanho_antes/(1024*1024):.1f} MB ->"
            f" {nome_base}_web.mp4: {tamanho_depois/(1024*1024):.1f} MB"
        )
      else:
        print(f"[ERRO] Falha ao comprimir {arquivo}")
        total_depois += tamanho_antes

  economia = (total_antes - total_depois) / (1024 * 1024)
  print("\n--- Resumo ---")
  print(f"Vídeos processados: {processados}")
  print(f"Tamanho inicial: {total_antes / (1024 * 1024):.2f} MB")
  print(f"Tamanho final:   {total_depois / (1024 * 1024):.2f} MB")
  print(f"Espaço reduzido: {economia:.2f} MB")


if __name__ == "__main__":
  otimizar_videos()