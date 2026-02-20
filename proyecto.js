class ClienteFintech {
  constructor(id, nombre, email, servicio, ahorro, estado="Activo"){
    this.id = id;
    this.nombre = nombre;
    this.email = email;
    this.servicio = servicio;
    this.ahorro = ahorro;
    this.estado = estado;
    this.transacciones = [];
    this.ahorroInicial = ahorro;
  }

  aplicarInteres(){
    const interes = this.ahorro * 0.05;
    this.ahorro += interes;
    this.transacciones.push(`Interés aplicado +$${interes.toFixed(2)}`);
  }

  depositar(monto){
    this.ahorro += monto;
    this.transacciones.push(`Depósito +$${monto}`);
  }

  retirar(monto){
    if(monto <= this.ahorro){
      this.ahorro -= monto;
      this.transacciones.push(`Retiro -$${monto}`);
    } else {
      alert("Fondos insuficientes");
    }
  }

  crecimiento(){
    if(this.ahorroInicial === 0) return 0;
    return ((this.ahorro - this.ahorroInicial) / this.ahorroInicial * 100).toFixed(2);
  }

  toggleEstado(){
    this.estado = this.estado === "Activo" ? "Inactivo" : "Activo";
  }
}

let clientes = JSON.parse(localStorage.getItem("clientes")) || [];
clientes = clientes.map(c => Object.assign(new ClienteFintech(), c));

const tabla = document.getElementById("tabla");

document.getElementById("formCliente").addEventListener("submit", function(e){
  e.preventDefault();

  const id = document.getElementById("editId").value;
  const nombre = document.getElementById("nombre").value;
  const email = document.getElementById("email").value;
  const servicio = document.getElementById("servicio").value;
  const ahorro = parseFloat(document.getElementById("ahorro").value);

  if(ahorro <= 0){
    alert("El monto debe ser mayor a 0");
    return;
  }

  if(id){
    clientes = clientes.map(c =>
      c.id == id ? new ClienteFintech(parseInt(id), nombre, email, servicio, ahorro, c.estado) : c
    );
  } else {
    const nuevo = new ClienteFintech(Date.now(), nombre, email, servicio, ahorro);
    clientes.push(nuevo);
  }

  guardar();
  render();
  this.reset();
  document.getElementById("editId").value="";
});

function render(){
  tabla.innerHTML="";
  let activos=0;
  let inactivos=0;
  let totalAhorro=0;

  clientes.forEach(c=>{
    if(c.estado==="Activo") activos++;
    else inactivos++;

    totalAhorro+=c.ahorro;

    tabla.innerHTML+=`
      <tr>
        <td>${c.nombre}</td>
        <td>${c.email}</td>
        <td>${c.servicio}</td>
        <td>
          $${c.ahorro.toFixed(2)}
          <br>
          <small>${c.crecimiento()}% crecimiento</small>
        </td>
        <td><span class="badge ${c.estado==="Activo"?"activo":"inactivo"}">${c.estado}</span></td>
        <td>
          <button class="action-btn" style="background:#16a34a" onclick="interes(${c.id})">Interés</button>
          <button class="action-btn" style="background:#10b981" onclick="depositar(${c.id})">Depositar</button>
          <button class="action-btn" style="background:#dc2626" onclick="retirar(${c.id})">Retirar</button>
          <button class="action-btn" style="background:#6366f1" onclick="toggle(${c.id})">Estado</button>
          <button class="action-btn" style="background:#f59e0b" onclick="editar(${c.id})">Editar</button>
          <button class="action-btn" style="background:#ef4444" onclick="eliminar(${c.id})">Eliminar</button>
          <button class="action-btn" style="background:#6b7280" onclick="verHistorial(${c.id})">Historial</button>
        </td>
      </tr>
    `;
  });

  document.getElementById("totalClientes").textContent=clientes.length;
  document.getElementById("activos").textContent=activos;
  document.getElementById("inactivos").textContent=inactivos;
  document.getElementById("totalAhorrado").textContent=totalAhorro.toFixed(2);
}

function interes(id){
  clientes = clientes.map(c=>{
    if(c.id===id) c.aplicarInteres();
    return c;
  });
  guardar();
  render();
}

function depositar(id){
  const monto = parseFloat(prompt("Monto a depositar:"));
  if(monto > 0){
    clientes = clientes.map(c=>{
      if(c.id===id) c.depositar(monto);
      return c;
    });
    guardar();
    render();
  }
}

function retirar(id){
  const monto = parseFloat(prompt("Monto a retirar:"));
  if(monto > 0){
    clientes = clientes.map(c=>{
      if(c.id===id) c.retirar(monto);
      return c;
    });
    guardar();
    render();
  }
}

function toggle(id){
  clientes = clientes.map(c=>{
    if(c.id===id) c.toggleEstado();
    return c;
  });
  guardar();
  render();
}

function editar(id){
  const c = clientes.find(c=>c.id===id);
  nombre.value=c.nombre;
  email.value=c.email;
  servicio.value=c.servicio;
  ahorro.value=c.ahorro;
  document.getElementById("editId").value=id;
}

function eliminar(id){
  clientes = clientes.filter(c=>c.id!==id);
  guardar();
  render();
}

function verHistorial(id){
  const cliente = clientes.find(c=>c.id===id);
  alert("Historial:\n\n"+cliente.transacciones.join("\n"));
}

function resetSistema(){
  if(confirm("¿Seguro que deseas eliminar todos los clientes?")){
    localStorage.removeItem("clientes");
    clientes=[];
    render();
  }
}

document.getElementById("buscar").addEventListener("input", function(){
  const texto = this.value.toLowerCase();
  const filas = tabla.getElementsByTagName("tr");
  Array.from(filas).forEach(fila=>{
    fila.style.display = fila.textContent.toLowerCase().includes(texto) ? "" : "none";
  });
});

document.getElementById("filtroEstado").addEventListener("change", function(){
  const valor = this.value;
  const filas = tabla.getElementsByTagName("tr");
  Array.from(filas).forEach(fila=>{
    fila.style.display = valor === "" || fila.textContent.includes(valor) ? "" : "none";
  });
});

document.getElementById("ordenar").addEventListener("change", function(){
  if(this.value==="mayor"){
    clientes.sort((a,b)=>b.ahorro-a.ahorro);
  } else if(this.value==="menor"){
    clientes.sort((a,b)=>a.ahorro-b.ahorro);
  }
  render();
});

function guardar(){
  localStorage.setItem("clientes", JSON.stringify(clientes));
}

render();