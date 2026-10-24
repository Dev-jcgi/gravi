using System;
using System.Collections;
using System.Collections.Generic;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;
using UnityEngine.SceneManagement;

/// <summary>
/// Telemetría anónima para la tesis: envía eventos de juego a Google Sheets
/// (ver integraciones/apps-script/Code.gs). Reemplaza a GameLogger en la versión web,
/// porque en WebGL no se puede escribir en "Mis Documentos".
///
/// Uso: copiar este archivo a Assets/Scripts/, agregarlo a un GameObject de la primera
/// escena (Prologue) y pegar la URL /exec en el campo "endpoint".
/// Desde otros scripts:  TelemetriaWeb.Registrar("puzzle_completado", "Time_Level 1", valor: tiempoRestante);
/// </summary>
public class TelemetriaWeb : MonoBehaviour
{
    [Tooltip("URL de la aplicación web de Apps Script (termina en /exec). Vacío = desactivado.")]
    [SerializeField] private string endpoint = "";
    [Tooltip("Escribe también en la consola de Unity.")]
    [SerializeField] private bool depurar = true;

    private static TelemetriaWeb instancia;
    private readonly Queue<string> cola = new Queue<string>();
    private string sesion;
    private bool enviando;

    void Awake()
    {
        if (instancia != null) { Destroy(gameObject); return; }
        instancia = this;
        DontDestroyOnLoad(gameObject);
        // Identificador aleatorio por partida: no contiene datos personales.
        sesion = Guid.NewGuid().ToString("N").Substring(0, 12);
        SceneManager.sceneLoaded += (escena, _) => Registrar("escena_cargada", escena.name);
        Registrar("partida_iniciada", SceneManager.GetActiveScene().name);
    }

    /// <summary>Registra un evento. nivel/valor/detalle son opcionales.</summary>
    public static void Registrar(string evento, string nivel = "", float valor = 0f, string detalle = "")
    {
        if (instancia == null) return;
        instancia.Encolar(evento, nivel, valor, detalle);
    }

    private void Encolar(string evento, string nivel, float valor, string detalle)
    {
        var json = new StringBuilder("{");
        Campo(json, "tipo", "evento");
        Campo(json, "sesion", sesion);
        Campo(json, "evento", evento);
        Campo(json, "escena", SceneManager.GetActiveScene().name);
        Campo(json, "nivel", nivel);
        Campo(json, "valor", valor.ToString(System.Globalization.CultureInfo.InvariantCulture));
        Campo(json, "detalle", detalle);
        Campo(json, "tiempoJuego", Time.realtimeSinceStartup.ToString("F1", System.Globalization.CultureInfo.InvariantCulture));
        Campo(json, "plataforma", Application.platform.ToString(), ultimo: true);
        json.Append('}');

        if (depurar) Debug.Log($"[Telemetría] {evento} {nivel} {valor} {detalle}");
        if (string.IsNullOrEmpty(endpoint)) return;
        cola.Enqueue(json.ToString());
        if (!enviando) StartCoroutine(Vaciar());
    }

    private IEnumerator Vaciar()
    {
        enviando = true;
        while (cola.Count > 0)
        {
            var cuerpo = Encoding.UTF8.GetBytes(cola.Peek());
            using (var req = new UnityWebRequest(endpoint, "POST"))
            {
                req.uploadHandler = new UploadHandlerRaw(cuerpo);
                req.downloadHandler = new DownloadHandlerBuffer();
                // text/plain evita la petición preflight CORS, que Apps Script no responde.
                req.SetRequestHeader("Content-Type", "text/plain;charset=utf-8");
                req.timeout = 10;
                yield return req.SendWebRequest();
                if (req.result == UnityWebRequest.Result.Success || cola.Count > 50)
                    cola.Dequeue();
                else
                    yield return new WaitForSecondsRealtime(3f); // reintenta más tarde
            }
        }
        enviando = false;
    }

    private static void Campo(StringBuilder sb, string clave, string valor, bool ultimo = false)
    {
        sb.Append('"').Append(clave).Append("\":\"")
          .Append((valor ?? "").Replace("\\", "\\\\").Replace("\"", "\\\""))
          .Append('"');
        if (!ultimo) sb.Append(',');
    }
}
