document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM Content Loaded!");

  // ---------- Auto Update Total ------------
  function updateTotals() {
    let rows = document.querySelectorAll("#itemsBody tr");
    let total = 0;

    rows.forEach((row, index) => {
      let qtyInput = row.querySelector(".item-qty");
      let priceInput = row.querySelector(".item-price");
      let totalCell = row.querySelector(".item-total");
      
      if (qtyInput && priceInput && totalCell) {
        let qty = parseFloat(qtyInput.value) || 0;
        let price = parseFloat(priceInput.value) || 0;
        let rowTotal = qty * price;

        totalCell.innerText = rowTotal.toFixed(2);
        total += rowTotal;

        // Update serial number
        let slCell = row.querySelector(".sl");
        if (slCell) {
          slCell.innerText = index + 1;
        }
      }
    });

    // Update total display
    let totalSpan = document.getElementById("total");
    if (totalSpan) {
      totalSpan.innerText = total.toFixed(2);
    }
    
    // Update due amount
    updateDue();
  }

  // ---------- Add Row ------------
  document.getElementById("addRow").addEventListener("click", () => {
    let tableBody = document.getElementById("itemsBody");

    let newRow = document.createElement("tr");
    newRow.innerHTML = `
      <td class="sl"></td>
      <td>
        <select class="item-desc">
          <option value=""></option>
          <option>Hydraulic / Gas Lift</option>
          <option>Chair Mechanism (Single)</option>
          <option>Chair Mechanism (Double)</option>
          <option>Chair Handle / Lever</option>
          <option>Chair Base (Metal)</option>
          <option>Chair Base (Nylon)</option>
          <option>Chair Wheel / Caster (Plastic)</option>
          <option>Chair Wheel / Caster (PU)</option>
          <option>Arm Rest (Fixed)</option>
          <option>Arm Rest (Adjustable)</option>
          <option>Back Rest Frame</option>
          <option>Seat Plate</option>
          <option>Net Back / Mesh Back</option>
          <option>Foam (Back Foam)</option>
          <option>Foam (Seat Foam)</option>
          <option>Chair Cover / Fabric / Rexine</option>
          <option>Screw Set / Bolt Nut</option>
          <option>Washer</option>
          <option>Spring</option>
          <option>Chair Pipe / Cylinder Cover</option>
          <option>Sofa Foam (Soft)</option>
          <option>Sofa Foam (Hard)</option>
          <option>Sofa Webbing / Belt</option>
          <option>Sofa Fabric</option>
          <option>Rexine / Leather</option>
          <option>Sofa Leg</option>
          <option>Sofa Frame (Wooden)</option>
          <option>Wood Polish</option>
          <option>Melamine Polish</option>
        </select>
      </td>
      <td><input class="item-qty" type="number" min="0"></td>
      <td><input class="item-price" type="number" min="0"></td>
      <td class="item-total">0.00</td>
    `;

    tableBody.appendChild(newRow);
    updateTotals();
  });

  // ---------- Remove Row ------------
  document.getElementById("removeRow").addEventListener("click", () => {
    let tableBody = document.getElementById("itemsBody");
    let rows = tableBody.querySelectorAll("tr");

    if (rows.length > 1) {
      rows[rows.length - 1].remove();
      updateTotals();
    }
  });

  // ---------- Auto Calculate When Typing (Event Delegation) ------------
  document.addEventListener("input", (e) => {
    if (
      e.target.classList.contains("item-qty") ||
      e.target.classList.contains("item-price")
    ) {
      updateTotals();
    } else if (e.target.classList.contains("tax-input")) {
      let subTotal = parseFloat(document.getElementById("subTotal").innerText) || 0;
      updateTaxes(subTotal);
      updateDue();
    } else if (e.target.classList.contains("advance")) {
      updateDue();
    }
  });

  // ---------- Calculate Due Amount ----------
  function updateDue() {
    let totalSpan = document.getElementById("total");
    let advanceInput = document.querySelector(".advance");
    let dueSpan = document.getElementById("due");
    
    if (totalSpan && advanceInput && dueSpan) {
      let total = parseFloat(totalSpan.innerText) || 0;
      let advance = parseFloat(advanceInput.value) || 0;
      let due = total - advance;
      dueSpan.innerText = due.toFixed(2);
    }
  }

  // ---------- Event Delegation for Auto Calculate ----------
  document.addEventListener("input", (e) => {
    if (
      e.target.classList.contains("item-qty") ||
      e.target.classList.contains("item-price")
    ) {
      updateTotals();
    } else if (e.target.classList.contains("advance")) {
      updateDue();
    }
  });

  // ---------- Hide Buttons During Print ----------
 function hideButtons() {
  document.querySelector(".actions").style.visibility = "hidden";
}

function showButtons() {
  document.querySelector(".actions").style.visibility = "visible";
}

  // Initialize on page load
  updateTotals();

  
  
  // ========== Save PDF ==========
  const savePdfBtn = document.getElementById("savePdfBtn");
  console.log("Save PDF button:", savePdfBtn);
  if (savePdfBtn) {
    savePdfBtn.addEventListener("click", async () => {
      console.log("Save PDF button clicked!");
      savePdfBtn.disabled = true;
      savePdfBtn.innerText = "Saving...";
      
      try {
        if (!window.electronAPI || !window.electronAPI.savePDF) {
          throw new Error("Save PDF API not available");
        }
        
        const res = await window.electronAPI.savePDF();
        console.log("PDF Response:", res);
        
        if (res?.success && res?.path) {
          alert(`✅ PDF saved successfully!\n\nLocation:\n${res.path}`);
          console.log("✅ PDF saved to:", res.path);
        } else if (res?.error) {
          alert(`❌ PDF save failed:\n${res.error}`);
          console.error("❌ Error:", res.error);
        } else {
          alert("❌ PDF save failed: Unknown error");
          console.error("❌ Unknown error");
        }
      } catch (err) {
        console.error("Save PDF error:", err);
        alert(`❌ Error saving PDF:\n${err.message}`);
      } finally {
        savePdfBtn.disabled = false;
        savePdfBtn.innerText = "Save PDF";
      }
    });
  }

  // ========== Print ==========
  const printBtn = document.getElementById("printBtn");
  console.log("Print button:", printBtn);
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      console.log("Print button clicked!");
      hideButtons();
      if (window.electronAPI && window.electronAPI.printPage) {
        window.electronAPI.printPage().catch(err => console.error("Print error:", err));
      } else {
        console.error("electronAPI.printPage is not available");
      }
      setTimeout(showButtons, 800);
    });
  }

});
