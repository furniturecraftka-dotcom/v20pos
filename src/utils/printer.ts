export class BTPrinter {
  char: BluetoothRemoteGATTCharacteristic | null = null;
  device: BluetoothDevice | null = null;
  _name = "";
  reconnectAttempts = 0;
  maxReconnect = 3;
  savedDeviceId = localStorage.getItem('hbs_pos_last_device');

  static SERVICE_UUIDS = [
    "000018f0-0000-1000-8000-00805f9b34fb",
    "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
    "49535343-fe7d-4ae5-8fa9-9fafd205e455",
    "00001101-0000-1000-8000-00805f9b34fb",
    "0000ff00-0000-1000-8000-00805f9b34fb",
    "0000180a-0000-1000-8000-00805f9b34fb",
    "00001800-0000-1000-8000-00805f9b34fb",
  ];

  get isSupported() {
    try { return typeof navigator !== "undefined" && !!navigator.bluetooth; } catch (e) { return false; }
  }

  async requestDevice() {
    if (!this.isSupported) {
      throw { code: "UNSUPPORTED", msg: "Web Bluetooth is not available.\nUse Chrome on Android or Desktop." };
    }
    try {
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: BTPrinter.SERVICE_UUIDS
      });
      return device;
    } catch (e: any) {
      if (e.name === "NotFoundError" || e.message?.includes("User cancelled"))
        throw { code: "CANCELLED", msg: "No device selected." };
      if (e.name === "SecurityError" || e.message?.includes("blocked"))
        throw { code: "BLOCKED", msg: "Bluetooth blocked by browser security.\nOpen this page directly in Chrome." };
      throw { code: "ERROR", msg: e.message || e.name || "Unknown error" };
    }
  }

  async connectDevice(device: BluetoothDevice) {
    this.device = device;
    this._name = device.name || "Thermal Printer";
    localStorage.setItem('hbs_pos_last_device', device.id);
    this.reconnectAttempts = 0;

    try {
      const server = await device.gatt?.connect();
      if (!server) throw new Error("GATT server not found");
      
      device.addEventListener("gattserverdisconnected", this.onDisconnected.bind(this));

      for (const uuid of BTPrinter.SERVICE_UUIDS) {
        try {
          const service = await server.getPrimaryService(uuid);
          const chars = await service.getCharacteristics();
          for (const c of chars) {
            if (c.properties.write || c.properties.writeWithoutResponse) {
              this.char = c;
              console.log(`Found write characteristic on ${uuid}`);
              return this._name;
            }
          }
        } catch (e) { /* ignore */ }
      }

      try {
        const services = await server.getPrimaryServices();
        for (const service of services) {
          const chars = await service.getCharacteristics();
          for (const c of chars) {
            if (c.properties.write || c.properties.writeWithoutResponse) {
              this.char = c;
              return this._name;
            }
          }
        }
      } catch (e) { }

      throw { code: "NO_CHAR", msg: "Connected but couldn't find print channel.\nEnsure printer is in pairing mode." };
    } catch (e: any) {
      this.device = null;
      if (e.code) throw e;
      throw { code: "CONNECT_FAIL", msg: "Failed to connect: " + (e.message || "GATT error") };
    }
  }

  onDisconnected = () => {
    console.log("Printer disconnected");
    this.char = null;
    if (this.device && this.reconnectAttempts < this.maxReconnect) {
      this.reconnectAttempts++;
      setTimeout(() => {
        if (this.device) {
          this.connectDevice(this.device).catch(e => console.warn("Reconnect failed", e));
        }
      }, 2000 * this.reconnectAttempts);
    }
  }

  async print(data: Uint8Array) {
    if (!this.char) throw new Error("Printer not connected");
    const chunk = 512;
    for (let i = 0; i < data.length; i += chunk) {
      try {
        await this.char.writeValueWithoutResponse(data.slice(i, i + chunk));
      } catch (e) {
        try {
          await this.char.writeValueWithResponse(data.slice(i, i + chunk));
        } catch (e2: any) {
          throw new Error("Write failed: " + e2.message);
        }
      }
      await new Promise(r => setTimeout(r, 60));
    }
  }

  disconnect() {
    try { if (this.device?.gatt?.connected) this.device.gatt.disconnect(); } catch (e) { }
    this.char = null;
    this.device = null;
    localStorage.removeItem('hbs_pos_last_device');
  }

  get connected() { return !!this.char; }
  get deviceName() { return this._name; }
}

export const btPrinter = new BTPrinter();
