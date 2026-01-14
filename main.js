const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.loadFile("index.html");
}


// ================= PRINT =================
ipcMain.handle("print-page", async (event) => {
  if (mainWindow) {
    // Wait a moment for content to fully render
    await new Promise(resolve => setTimeout(resolve, 300));
    
    await mainWindow.webContents.print({
      silent: false,
      printBackground: true,
      pageSize: "A4",
      margins: {
        marginType: "default",
        top: 10,
        bottom: 10,
        left: 10,
        right: 10
      }
    });
  }
});

// ================= SAVE AS PDF =================
ipcMain.handle("save-pdf", async () => {
  try {
    if (!mainWindow) throw new Error("Main window not found");

    // Ensure page fully rendered
    await mainWindow.webContents.executeJavaScript(
      "document.fonts.ready"
    );

    const pdfData = await mainWindow.webContents.printToPDF({
      printBackground: true,
      landscape: false
    });

    const documentsPath = app.getPath("documents");
    const invoiceFolder = path.join(documentsPath, "FNF Invoices");

    if (!fs.existsSync(invoiceFolder)) {
      fs.mkdirSync(invoiceFolder, { recursive: true });
    }

    const pdfPath = path.join(
      invoiceFolder,
      `invoice-${Date.now()}.pdf`
    );

    fs.writeFileSync(pdfPath, pdfData);

    console.log("✅ PDF saved:", pdfPath);
    return { success: true, path: pdfPath };

  } catch (err) {
    console.error("❌ PDF error:", err);
    return { success: false, error: err.message };
  }
});


app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (mainWindow === null) {
    createWindow();
  }
});
