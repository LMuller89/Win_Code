console.log("product-status.js: Script carregado");

// --- FUNÇÃO PRINCIPAL: CARREGA STATUS DO PRODUTO ---
async function loadProductStatus() {
  console.log("loadProductStatus: Iniciando execução");

  const pathname = window.location.pathname;

  // Se estiver na página buy_product1.html, configurar o botão diretamente
  if (pathname.includes("buy_product1.html")) {
    console.log(
      "Página buy_product1.html detectada, configurando botão diretamente"
    );
    showBuyButton();
    return;
  }

  const circle = document.getElementById("status-circle");
  const text = document.getElementById("status-text");

  if (!circle || !text) {
    console.error("Elementos DOM não encontrados", { circle, text });
    return;
  }

  try {
    const response = await fetch("/api/check_product/sitepersonalizado", {
      method: "GET",
      credentials: "include",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      circle.style.backgroundColor = "gray";
      text.textContent =
        response.status === 401 ? "Não autenticado" : "Erro ao carregar";
      removeActionButton();
      return;
    }

    const data = await response.json();
    const isActive = data.sitepersonalizado_is_active;

    if (isActive === true) {
      circle.style.backgroundColor = "green";
      text.textContent = "Ativo";
      showPanelButton(); // <- Novo botão para acessar o painel
    } else {
      circle.style.backgroundColor = "red";
      text.textContent = "Não ativado";
      showBuyButton();
    }
  } catch (err) {
    console.error("Erro na execução", err);
    circle.style.backgroundColor = "gray";
    text.textContent = "Erro ao carregar";
    removeActionButton();
  }
}

// --- BOTÃO DE COMPRA ---
function showBuyButton() {
  createOrUpdateButton("Finalizar Compra", async (event) => {
    const btn = event.currentTarget;

    // --- efeito visual de clique ---
    btn.style.filter = "brightness(70%)"; // escurece o botão
    setTimeout(() => {
      btn.style.filter = "brightness(100%)"; // volta ao normal
    }, 2000); // 2 segundos de efeito

    // --- chama o checkout normalmente ---
    try {
      const response = await fetch("/api/create_checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          project_name: "Site Personalizado",
          domain: window.location.hostname,
        }),
      });

      const data = await response.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Erro ao iniciar o pagamento: " + (data.error || "Desconhecido"));
      }
    } catch (err) {
      console.error("Erro ao criar sessão de checkout", err);
      alert("Falha ao iniciar o pagamento.");
    }
  });
}

// --- BOTÃO DO PAINEL ---
function showPanelButton() {
  createOrUpdateButton("Acessar Painel", () => {
    console.log("Redirecionando para /product-manager");
    window.location.href = "/product-manager";
  });
}

// --- FUNÇÃO GENÉRICA PARA CRIAR/ATUALIZAR BOTÕES ---
function createOrUpdateButton(label, onClick) {
  let container = document.getElementById("buy-product-container");
  let btn = document.getElementById("buy-product-btn");

  if (!container) {
    const footer = document.querySelector("footer");
    if (!footer) {
      console.error("Footer não encontrado");
      return;
    }
    container = document.createElement("div");
    container.id = "buy-product-container";
    container.style.textAlign = "center";
    container.style.margin = "2rem auto";
    footer.parentNode.insertBefore(container, footer);
  }

  if (!btn) {
    btn = document.createElement("button");
    btn.id = "buy-product-btn";
    btn.className = "cta-button";
    container.appendChild(btn);
  }

  // Resetar listeners
  btn.replaceWith(btn.cloneNode(true));
  btn = document.getElementById("buy-product-btn");

  // Configurar
  btn.textContent = label;
  btn.addEventListener("click", onClick);
}

// --- REMOVER BOTÃO ---
function removeActionButton() {
  const container = document.getElementById("buy-product-container");
  if (container) container.remove();
}

// --- EXECUÇÃO QUANDO DOM PRONTO ---
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOMContentLoaded: chamando loadProductStatus");
  loadProductStatus();
});
