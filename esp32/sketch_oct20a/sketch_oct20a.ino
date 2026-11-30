#include <WiFi.h>
#include <WebServer.h>
#include <ArduinoJson.h>
#include <BluetoothSerial.h>

int tentativasConexaoBluetooth = 0;

const char* ssid = "Redmi Note 14S";
const char* password = "56788269";

bool conectado = false;

BluetoothSerial SerialBT;

WebServer server(8080);
JsonDocument doc;


void handleNull(){

  String message;

  doc["message"] = "Aplicação rodando";
  serializeJson(doc, message);

  server.send(200, "application/json", message);

  doc.clear();
}

void imprimirTesteSimples() {
  if (!SerialBT.connected()) {
    Serial.println("Erro: Impressora nao conectada!");
    return;
  }

  SerialBT.println("================================");
  SerialBT.println("      TESTE CONECTIVIDADE       ");
  SerialBT.println("================================");
  SerialBT.println(" O ESP32 funcionou perfeitamente ");
  SerialBT.println(" com a impressora Golden Sky!   ");
  SerialBT.println("================================");

  SerialBT.write(0x1B);
  SerialBT.write(0x64);
  SerialBT.write(3); 
  
  SerialBT.write(0x1D);
  SerialBT.write(0x56);
  SerialBT.write(65);
  SerialBT.write(0);

  Serial.println("Texto enviado e papel cortado!");
}

// POST /imprimir
// Recebe o cupom pronto (bytes ESC/POS) escrito em hexadecimal, ex: "1B40524553..."
// e repassa byte a byte para a impressora pelo Bluetooth.
// O hexadecimal é necessário porque o WebServer corta o texto no primeiro byte 0x00,
// e os comandos ESC/POS têm vários zeros (ex: desligar negrito = 1B 45 00).
void imprimir() {
  // Se a impressora caiu, tenta reconectar uma vez antes de desistir
  if (!SerialBT.connected()) {
    SerialBT.connect("SMART PRINTER");
  }

  if (!SerialBT.connected()) {
    server.send(503, "application/json", "{\"error\":\"Impressora nao conectada ao ESP32\"}");
    return;
  }

  String hex = server.arg("plain");

  if (hex.length() == 0 || hex.length() % 2 != 0) {
    server.send(400, "application/json", "{\"error\":\"Conteudo invalido: envie os bytes em hexadecimal\"}");
    return;
  }

  // Cada 2 caracteres viram 1 byte: "1B" -> 0x1B
  for (unsigned int i = 0; i < hex.length(); i += 2) {
    char par[3] = { hex[i], hex[i + 1], '\0' };
    SerialBT.write((uint8_t) strtol(par, NULL, 16));
  }

  Serial.print("Cupom impresso: ");
  Serial.print(hex.length() / 2);
  Serial.println(" bytes");

  server.send(200, "application/json", "{\"message\":\"Cupom enviado para a impressora\"}");
}



void setup() {

  Serial.begin(115200);
  SerialBT.begin("ESP_32", true);
  
  SerialBT.setPin("1234", 4);

  Serial.println("Conectando ao Bluetooth");

  while(!conectado && tentativasConexaoBluetooth <= 10){
    conectado = SerialBT.connect("SMART PRINTER");

    if(!conectado){
      Serial.println(".");
      delay(1000);
    }

    tentativasConexaoBluetooth++;
  }

  if(conectado){
    Serial.println("Impressora conectada");
  }


  WiFi.begin(ssid, password);
  Serial.println("Conectando à rede");

  while(WiFi.status() != WL_CONNECTED){
    Serial.println(".");
    delay(1000);
  }

  if(WiFi.status() == WL_CONNECTED){
    Serial.print("Rede Conectada. IP: ");
    Serial.println(WiFi.localIP());
  }


  server.on("/", HTTP_GET, handleNull);
  server.on("/teste/impressora", HTTP_GET, imprimirTesteSimples);
  server.on("/imprimir", HTTP_POST, imprimir);

  server.begin();
}

void loop() {
  server.handleClient();
}
