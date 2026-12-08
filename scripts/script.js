const elementoInput = document.getElementById("cep");
const elementoButton = document.getElementById("buscar");
const elementoResultado = document.getElementById("resultado");
const elementoMensagem = document.getElementById("mensagem");
const elementoMapa = document.getElementById("mapa");
const elementoSelectEstado = document.getElementById("uf");
const elementoInputCidade = document.getElementById("cidade");
const elementoInputLogradouro = document.getElementById("logradouro");
const elementoButtonBuscarCep = document.getElementById("buscarcep");

const elementoCard1 = document.querySelector(".card-1");
const elementoCard2 = document.querySelector(".card-2");
const elementoWelcomeBox = document.querySelector(".welcome-box");
const elementoMapLocation = document.querySelector(".map-location");

let mapa = null;
let marcador = null;

function buscaPorEndereco(){
    elementoCard1.style.display = "flex";
    elementoCard2.style.display = "none";
    elementoWelcomeBox.style.display = "none";
    elementoMensagem.textContent = "";
}

function buscaPorCEP(){
    elementoCard1.style.display = "none";
    elementoCard2.style.display = "flex";
    elementoWelcomeBox.style.display = "none";
    elementoMensagem.textContent = "";
}

elementoButton.addEventListener("click", async function() {
    elementoWelcomeBox.style.display = "none";
    elementoResultado.style.display = "flex";
    elementoMensagem.style.display = "block";
    elementoMapa.style.display = "block";
    elementoMapLocation.style.display = "block";
    elementoMensagem.textContent = "Buscando Endereço...";
    elementoResultado.innerHTML = "";

    const cep = elementoInput.value.replace(/\D/g, "");

    if (cep === "") {
        elementoMensagem.textContent = "Campo CEP vazio, tente novamente.";
        elementoResultado.innerHTML = "";
        elementoMapa.style.display = "none";
        elementoMapLocation.style.display = "none";
        return
    }

    if (cep.length != 8) {
        elementoMensagem.textContent = "Digite um CEP válido com 8 números.";
        elementoMapa.style.display = "none";
        elementoMapLocation.style.display = "none";
        return
    }

    try {
        const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);

        if (!resposta.ok) {
            throw new Error("Erro na requisição.");
        }

        const dados = await resposta.json();

        if (dados.erro) {
            elementoMensagem.textContent = "CEP não encontrado.";
            elementoMapa.style.display = "none";
            elementoMapLocation.style.display = "none";
            return;
        }

        elementoMensagem.textContent = "";
        if (dados.logradouro != "") {
            elementoResultado.innerHTML = `
            <p>O Cep <strong>${dados.cep}</strong> pertence ao logradouro <strong>${dados.logradouro} ${dados.complemento}</strong>,
            fica no bairro <strong>${dados.bairro}</strong>, na cidade de <strong>${dados.localidade} ${dados.estado} (${dados.uf})</strong>,
            na região <strong>${dados.regiao}</strong> do <strong> Brasil</strong>.
            </p>
        `;
            elementoMapLocation.innerHTML = `<p>Veja <strong>${dados.logradouro} ${dados.complemento}</strong> no mapa:<p>`;
        } else{
            elementoResultado.innerHTML = `
            <p>O Cep <strong>${dados.cep}</strong> pertence a cidade de <strong>${dados.localidade} ${dados.estado} (${dados.uf})</strong>,
            na região <strong>${dados.regiao}</strong> do <strong> Brasil</strong>.
            </p>
        `;
            elementoMapLocation.innerHTML = `<p>Veja <strong>${dados.localidade} ${dados.estado} (${dados.uf})</strong> no mapa:<p>`;
        }
        try {
            await mostrarNoMapa(dados);
        } catch (erroMapa) {
            console.error("Erro apenas no mapa:", erroMapa);
            elementoMensagem.textContent = "Endereço encontrado, mapa indisponível.";
            elementoMapa.style.display = "none";
            elementoMapLocation.style.display = "none";
        }
    }
     catch (erro) {
        elementoMensagem.textContent = "Falha ao buscar o CEP. Tente novamente.";
        elementoMapa.style.display = "none";
        elementoMapLocation.style.display = "none";
        console.error(erro);
    }


});

elementoButtonBuscarCep.addEventListener("click", async function() {
    elementoWelcomeBox.style.display = "none";
    elementoResultado.style.display = "flex";
    elementoMensagem.style.display = "block";
    elementoMapa.style.display = "block";
    elementoMapLocation.style.display = "block";
    const uf = elementoSelectEstado.value;
    const cidade = elementoInputCidade.value;
    const logradouro = elementoInputLogradouro.value;

    elementoMensagem.textContent = "Buscando CEP...";
    elementoResultado.innerHTML = "";

    if (uf === "" || cidade === "") {
        elementoMensagem.textContent = "Campo Estado e/ou campo Cidade não foi informado, tente novamente.";
        elementoResultado.innerHTML = "";
        elementoMapa.style.display = "none";
        elementoMapLocation.style.display = "none";
        return
    }

    if (cidade.length < 3 || (logradouro.length > 0 & logradouro.length < 3)) {
        elementoMensagem.textContent = "Campo cidade e/ou campo Logradouro inválido, (mínimo 3 letras).";
        elementoMapa.style.display = "none";
        elementoMapLocation.style.display = "none";
        return;
    }

    if (elementoInputLogradouro.value != "") {
        try {

            const resposta = await fetch(`https://viacep.com.br/ws/${uf}/${cidade}/${logradouro}/json/`);

            if (!resposta.ok) {
                throw new Error("Erro na requisição.");
            }

            const dados = await resposta.json();

            if (dados.length === 0) {
                elementoMensagem.textContent = "CEP não encontrado.";
                elementoMapa.style.display = "none";
                elementoMapLocation.style.display = "none";
                return;
            }

            elementoMensagem.textContent = "";
            for (let dado of dados) {
                elementoResultado.innerHTML += `
                    <p><strong>${dado.cep}</strong> é o CEP do logradouro <strong>${dado.logradouro} ${dado.complemento} </strong>, 
                    bairro <strong>${dado.bairro}</strong>, na Cidade de <strong>${dado.localidade} ${dado.estado} (${dado.uf})</strong>,  
                    na região <strong>${dado.regiao}</strong> do <strong>Brasil</strong>.
                    </p>
                `;
            }
            elementoMapLocation.innerHTML = `<p>Veja <strong>${dados[0].logradouro} ${dados[0].complemento}</strong> no mapa:<p>`;
            try {
                await mostrarNoMapa(dados[0]);
            } catch (erroMapa) {
                console.error("Erro apenas no mapa:", erroMapa);
                elementoMensagem.textContent = "Endereço encontrado, mapa indisponível.";
                elementoMapa.style.display = "none";
                elementoMapLocation.style.display = "none";
            }
        }
        catch (erro) {
            elementoMensagem.textContent = "Falha ao buscar o CEP. Tente novamente.";
            elementoMapa.style.display = "none";
            elementoMapLocation.style.display = "none";
            console.error(erro);
        }

    } else {
        try {

            const resposta = await fetch(`https://viacep.com.br/ws/${uf}/${cidade}/${cidade}/json/`);

            if (!resposta.ok) {
                throw new Error("Erro na requisição.");
            }

            const dados = await resposta.json();

            if (dados.erro) {
                elementoMensagem.textContent = "CEP não encontrado.";
                elementoMapa.style.display = "none";
                elementoMapLocation.style.display = "none";
                return;
            }

            elementoMensagem.textContent = "";
            if (dados[0].logradouro === ""){
                elementoResultado.innerHTML = `
                    <p><strong>${dados[0].cep}</strong> é o CEP da Cidade de <strong>${dados[0].localidade} 
                    ${dados[0].estado} (${dados[0].uf})</strong> na região <strong>${dados[0].regiao}</strong> do Brasil.
                    </p>
                `;
                elementoMapLocation.innerHTML = `<p>Veja <strong>${dados[0].localidade} ${dados[0].estado} (${dados[0].uf})</strong> no mapa:<p>`;
            } else {
                elementoResultado.innerHTML = `
                    <p>A Cidade de <strong>${dados[0].localidade}</strong> não tem um CEP único, ela conta com CEP por logradouro,
                    por exemplo <strong>${dados[0].cep} </strong> é o CEP do logradouro <strong>${dados[0].logradouro} ${dados[0].complemento}</strong> 
                    no bairro <strong>${dados[0].bairro}. Se quiser um logradouro especifico adicione o seu nome na busca</strong>.
                    </p>
                `;
                elementoMapLocation.innerHTML = `<p>Veja <strong>${dados[0].logradouro} ${dados[0].complemento}</strong> no mapa:<p>`;
            }
            try {
                await mostrarNoMapa(dados[0]);
            } catch (erroMapa) {
                console.error("Erro apenas no mapa:", erroMapa);
                elementoMensagem.textContent = "Endereço encontrado, mapa indisponível.";
                elementoMapa.style.display = "none";
                elementoMapLocation.style.display = "none";
            }
        }
        catch (erro) {
            elementoMensagem.textContent = "Falha ao buscar o CEP. Tente novamente.";
            elementoMapa.style.display = "none";
            elementoMapLocation.style.display = "none";
            console.error(erro);
        }
    }

});



async function mostrarNoMapa(dados) {
    // Monta a busca juntando rua (se houver), cidade, estado e país
    const endereco = `${dados.logradouro ? dados.logradouro + ", " : ""}${dados.localidade}, ${dados.uf}, Brasil`;

    const respostaGeo = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(endereco)}`
    );

    if (!respostaGeo.ok) return;

    const coordenadas = await respostaGeo.json();

    if (coordenadas.length === 0) {
        elementoMensagem.textContent = "Endereço encontrado, mapa indisponível.";
        elementoMapa.style.display = "none";
        elementoMapLocation.style.display = "none";
        return;
    }

    const lat = parseFloat(coordenadas[0].lat);
    const lon = parseFloat(coordenadas[0].lon);

    // Exibe a div do mapa
    elementoMapa.style.display = "block";

    if(dados.logradouro === ""){
        if (!mapa) {
            mapa = L.map("mapa").setView([lat, lon], 9);
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution: '© OpenStreetMap'
            }).addTo(mapa);
            marcador = L.marker([lat, lon]).addTo(mapa);
        } else {
            // Se já existe de uma busca anterior, apenas move a câmera e o pino
            mapa.setView([lat, lon], 9);
            marcador.setLatLng([lat, lon]);
        }
    } else {
        if (!mapa) {
            mapa = L.map("mapa").setView([lat, lon], 17);
            L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
                attribution: '© OpenStreetMap'
            }).addTo(mapa);
            marcador = L.marker([lat, lon]).addTo(mapa);
        } else {
            // Se já existe de uma busca anterior, apenas move a câmera e o pino
            mapa.setView([lat, lon], 17);
            marcador.setLatLng([lat, lon]);
        }
    }

    // Corrige o tamanho do mapa caso a div estivesse oculta
    mapa.invalidateSize();
    
}