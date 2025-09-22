console.log("product-manager.js: carregado");

document.addEventListener("DOMContentLoaded", async () => {
  const stateNoActive = document.getElementById("state-noactive");
  const stateActive = document.getElementById("state-active");

  try {
    const res = await fetch("/api/product/manager", {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      console.error("Erro ao carregar status do produto");
      stateNoActive.classList.remove("hidden");
      return;
    }

    const data = await res.json();
    console.log("product-manager.js: Dados recebidos", data);

    if (data.status === "noactive") {
      stateNoActive.classList.remove("hidden");
    } else if (data.status === "active") {
      stateActive.classList.remove("hidden");
      document.getElementById("server-ip").textContent = data.ip;
      document.getElementById("server-dns1").textContent = data.dns1;
      document.getElementById("server-dns2").textContent = data.dns2;
    }
  } catch (err) {
    console.error("Erro:", err);
    stateNoActive.classList.remove("hidden");
  }
});
