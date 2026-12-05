/* Almacenamiento local exclusivo para datos ficticios de demostración. */
(function () {
    "use strict";

    const STORAGE_KEY = "emprendepedido_demo_catalogos_v1";
    const seed = {
        clientes: [
            { id: "cli-demo-1", nombres: "Ana Demo", apellidos: "Repostería", telefono: "3000000001", email: "ana.demo@example.test", direccion_entrega: "Dirección ficticia 1", fecha_registro: "2026-01-10" },
            { id: "cli-demo-2", nombres: "Luis Ejemplo", apellidos: "Pasteles", telefono: "3000000002", email: "", direccion_entrega: "", fecha_registro: "2026-01-12" }
        ],
        categorias: [
            { id: "cat-demo-1", nombre: "Tortas de muestra", descripcion: "Categoría ficticia para demostración" },
            { id: "cat-demo-2", nombre: "Cupcakes de muestra", descripcion: "Productos de ejemplo" }
        ],
        productos: [
            { id: "prod-demo-1", categoria_id: "cat-demo-1", nombre: "Torta Demo", descripcion: "Producto de demostración", precio_base: 45000, estado: "ACTIVO" },
            { id: "prod-demo-2", categoria_id: "cat-demo-2", nombre: "Cupcake Ejemplo", descripcion: "Producto ficticio", precio_base: 5000, estado: "ACTIVO" }
        ]
    };

    function copy(value) { return JSON.parse(JSON.stringify(value)); }

    function buildDemoOrders(current) {
        const customers = current.clientes;
        const products = current.productos;
        if (!customers.length || !products.length) return { pedidos: [], detallesPedido: [], personalizaciones: [] };

        const customerIds = customers.map(function (item) { return item.id; });
        const productIds = products.map(function (item) { return item.id; });
        const orderDefinitions = [
            { pedido_id: "pedido-demo-1", cliente_id: customerIds[0], fecha_registro: "2026-11-10T09:00:00-05:00", fecha_entrega: "2026-11-15T14:00:00-05:00", estado_pedido: "RECIBIDO", metodo_pago: "EFECTIVO" },
            { pedido_id: "pedido-demo-2", cliente_id: customerIds[Math.min(1, customerIds.length - 1)], fecha_registro: "2026-11-12T10:30:00-05:00", fecha_entrega: "2026-11-18T16:00:00-05:00", estado_pedido: "EN_PREPARACION", metodo_pago: "TRANSFERENCIA" },
            { pedido_id: "pedido-demo-3", cliente_id: customerIds[0], fecha_registro: "2026-11-14T11:15:00-05:00", fecha_entrega: "2026-11-20T12:00:00-05:00", estado_pedido: "ENTREGADO", metodo_pago: "NEQUI" },
            { pedido_id: "pedido-demo-4", cliente_id: customerIds[Math.min(1, customerIds.length - 1)], fecha_registro: "2026-11-16T08:45:00-05:00", fecha_entrega: "2026-11-22T13:00:00-05:00", estado_pedido: "CANCELADO", metodo_pago: "TARJETA" }
        ];
        const detailDefinitions = [
            { detalle_id: "detalle-demo-1", pedido_id: "pedido-demo-1", producto_id: productIds[0], cantidad: 2, personalizacion: { personalizacion_id: "personalizacion-demo-1", sabor_masa: "Vainilla", tipo_frosting: "Buttercream", sabor_relleno: "Arequipe", mensaje_decorativo: "Feliz día", costo_adicional: 12000 } },
            { detalle_id: "detalle-demo-2", pedido_id: "pedido-demo-1", producto_id: productIds[Math.min(1, productIds.length - 1)], cantidad: 6 },
            { detalle_id: "detalle-demo-3", pedido_id: "pedido-demo-2", producto_id: productIds[0], cantidad: 1 },
            { detalle_id: "detalle-demo-4", pedido_id: "pedido-demo-3", producto_id: productIds[Math.min(1, productIds.length - 1)], cantidad: 12 },
            { detalle_id: "detalle-demo-5", pedido_id: "pedido-demo-4", producto_id: productIds[0], cantidad: 1 }
        ];
        const detallesPedido = detailDefinitions.map(function (definition) {
            const product = products.find(function (item) { return item.id === definition.producto_id; });
            const unitPrice = Number(product.precio_base);
            return { detalle_id: definition.detalle_id, pedido_id: definition.pedido_id, producto_id: definition.producto_id, cantidad: definition.cantidad, precio_unitario: unitPrice, subtotal: calculateSubtotal(definition.cantidad, unitPrice) };
        });
        const personalizaciones = detailDefinitions.filter(function (definition) { return definition.personalizacion; }).map(function (definition) {
            return Object.assign({ detalle_id: definition.detalle_id }, definition.personalizacion);
        });
        const pedidos = orderDefinitions.map(function (order) {
            const ownDetails = detallesPedido.filter(function (detail) { return detail.pedido_id === order.pedido_id; });
            return Object.assign({}, order, { total_pedido: calculateTotal(ownDetails, personalizaciones) });
        });
        return { pedidos: pedidos, detallesPedido: detallesPedido, personalizaciones: personalizaciones };
    }

    function load() {
        let saved;
        try {
            saved = localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            console.warn("No fue posible acceder al almacenamiento local de demostración.");
            return Object.assign(copy(seed), { pedidos: [], detallesPedido: [], personalizaciones: [] });
        }
        if (!saved) {
            const initial = Object.assign(copy(seed), buildDemoOrders(seed));
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
            } catch (error) {
                console.warn("No fue posible guardar los datos locales de demostración.");
            }
            return initial;
        }

        try {
            const value = JSON.parse(saved);
            if (!value || !Array.isArray(value.clientes) || !Array.isArray(value.categorias) || !Array.isArray(value.productos)) throw new Error("Datos de demostración inválidos");
            let migrated = false;
            if (!Array.isArray(value.pedidos)) {
                Object.assign(value, buildDemoOrders(value));
                migrated = true;
            }
            if (!Array.isArray(value.detallesPedido)) { value.detallesPedido = []; migrated = true; }
            if (!Array.isArray(value.personalizaciones)) { value.personalizaciones = []; migrated = true; }
            if (migrated) {
                try { localStorage.setItem(STORAGE_KEY, JSON.stringify(value)); }
                catch (error) { console.warn("No fue posible persistir la ampliación de datos de demostración."); }
            }
            return value;
        } catch (error) {
            console.warn("No fue posible leer los datos locales de demostración.");
            return Object.assign(copy(seed), { pedidos: [], detallesPedido: [], personalizaciones: [] });
        }
    }

    let state = load();

    function persist() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            return true;
        } catch (error) {
            throw new Error("No se pudieron guardar los datos de demostración en este navegador.");
        }
    }

    function collection(name) {
        if (!Object.prototype.hasOwnProperty.call(state, name)) throw new Error("Colección no disponible.");
        return state[name];
    }

    function list(name) { return copy(collection(name)); }
    function save(name, record) {
        const rows = collection(name);
        const index = rows.findIndex(function (item) { return item.id === record.id; });
        if (index < 0) rows.push(record); else rows[index] = record;
        persist();
        return copy(record);
    }
    function remove(name, id) {
        state[name] = collection(name).filter(function (item) { return item.id !== id; });
        persist();
    }
    function createId(prefix) {
        return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
    }

    function allRecordIds(current) {
        return [].concat(
            (current.clientes || []).map(function (item) { return item.id; }),
            (current.categorias || []).map(function (item) { return item.id; }),
            (current.productos || []).map(function (item) { return item.id; }),
            (current.pedidos || []).map(function (item) { return item.pedido_id; }),
            (current.detallesPedido || []).map(function (item) { return item.detalle_id; }),
            (current.personalizaciones || []).map(function (item) { return item.personalizacion_id; })
        ).filter(Boolean);
    }

    function uniqueId(prefix, usedIds) {
        for (let attempt = 0; attempt < 100; attempt += 1) {
            const id = createId(prefix);
            if (!usedIds.has(id)) {
                usedIds.add(id);
                return id;
            }
        }
        throw new Error("No fue posible generar un identificador único. Intenta guardar de nuevo.");
    }

    function amountInCents(value, fieldName) {
        const amount = Number(value);
        if (!Number.isFinite(amount) || amount < 0) throw new Error(fieldName + " debe ser un valor numérico igual o mayor que cero.");
        return Math.round((amount + Number.EPSILON) * 100);
    }

    function dateTimeLocalWithOffset(value) {
        const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(String(value || ""));
        if (!match) throw new Error("Ingresa una fecha y hora de entrega válidas.");
        const date = new Date(value);
        if (!Number.isFinite(date.getTime()) || date.getFullYear() !== Number(match[1]) || date.getMonth() + 1 !== Number(match[2]) || date.getDate() !== Number(match[3]) || date.getHours() !== Number(match[4]) || date.getMinutes() !== Number(match[5])) {
            throw new Error("Ingresa una fecha y hora de entrega válidas.");
        }
        const offset = -date.getTimezoneOffset();
        const sign = offset >= 0 ? "+" : "-";
        const absoluteOffset = Math.abs(offset);
        const pad = function (number) { return String(number).padStart(2, "0"); };
        const seconds = match[6] || "00";
        return match[1] + "-" + match[2] + "-" + match[3] + "T" + match[4] + ":" + match[5] + ":" + seconds + sign + pad(Math.floor(absoluteOffset / 60)) + ":" + pad(absoluteOffset % 60);
    }

    function createPedidoWithDetails(payload) {
        if (!payload || typeof payload !== "object") throw new Error("Los datos del pedido están incompletos.");
        let latest;
        let originalRaw;
        try {
            originalRaw = localStorage.getItem(STORAGE_KEY);
            if (!originalRaw) throw new Error("No se encontraron los datos locales actuales. Recarga la página e intenta de nuevo.");
            latest = JSON.parse(originalRaw);
        } catch (error) {
            if (error instanceof SyntaxError) throw new Error("Los datos locales no se pudieron leer. No se guardó el pedido.");
            throw error;
        }
        if (!latest || !Array.isArray(latest.clientes) || !Array.isArray(latest.categorias) || !Array.isArray(latest.productos)) {
            throw new Error("Los datos locales están incompletos. No se guardó el pedido.");
        }
        ["pedidos", "detallesPedido", "personalizaciones"].forEach(function (name) {
            if (!Array.isArray(latest[name])) latest[name] = copy(Array.isArray(state[name]) ? state[name] : []);
        });

        const clientId = String(payload.cliente_id || "");
        if (!latest.clientes.some(function (client) { return client.id === clientId; })) throw new Error("Selecciona un cliente existente.");
        const delivery = dateTimeLocalWithOffset(payload.fecha_entrega);
        const validPayments = ["EFECTIVO", "TRANSFERENCIA", "NEQUI", "TARJETA"];
        if (validPayments.indexOf(payload.metodo_pago) < 0) throw new Error("Selecciona un método de pago permitido.");
        if (!Array.isArray(payload.detalles) || payload.detalles.length === 0) throw new Error("Agrega al menos un producto al pedido.");

        const usedIds = new Set(allRecordIds(latest));
        const orderId = uniqueId("pedido-demo", usedIds);
        const customizations = [];
        const details = payload.detalles.map(function (line) {
            const productId = String(line.producto_id || "");
            const product = latest.productos.find(function (item) { return item.id === productId; });
            if (!product || product.estado !== "ACTIVO") throw new Error("Todos los productos deben existir y estar activos.");
            const quantity = Number(line.cantidad);
            if (!Number.isInteger(quantity) || quantity <= 0) throw new Error("La cantidad de cada producto debe ser un número entero mayor que cero.");

            const unitPriceCents = amountInCents(product.precio_base, "El precio del producto");
            const unitPrice = unitPriceCents / 100;
            const subtotal = calculateSubtotal(quantity, unitPrice);
            const subtotalCents = Math.round(subtotal * 100);
            if (!Number.isSafeInteger(subtotalCents) || subtotalCents > 9999999999) throw new Error("El subtotal excede el valor permitido.");
            const detailId = uniqueId("detalle-demo", usedIds);
            const detail = {
                detalle_id: detailId,
                pedido_id: orderId,
                producto_id: productId,
                cantidad: quantity,
                precio_unitario: unitPrice,
                subtotal: subtotal
            };

            if (line.personalizacion) {
                const customization = line.personalizacion;
                const fields = [
                    ["sabor_masa", 40, "El sabor de masa"],
                    ["tipo_frosting", 40, "El tipo de frosting"],
                    ["sabor_relleno", 40, "El sabor de relleno"],
                    ["mensaje_decorativo", 100, "El mensaje decorativo"]
                ];
                const cleanCustomization = {};
                fields.forEach(function (field) {
                    const value = String(customization[field[0]] || "").trim();
                    if (value.length > field[1]) throw new Error(field[2] + " supera el máximo de " + field[1] + " caracteres.");
                    cleanCustomization[field[0]] = value || null;
                });
                const rawAdditional = customization.costo_adicional == null || customization.costo_adicional === "" ? 0 : Number(customization.costo_adicional);
                const additionalCents = amountInCents(rawAdditional, "El costo adicional");
                if (Math.abs(rawAdditional * 100 - additionalCents) > 0.000001) throw new Error("El costo adicional debe tener máximo dos decimales.");
                cleanCustomization.costo_adicional = additionalCents / 100;
                cleanCustomization.personalizacion_id = uniqueId("personalizacion-demo", usedIds);
                cleanCustomization.detalle_id = detailId;
                customizations.push(cleanCustomization);
            }
            return detail;
        });

        const total = calculateTotal(details, customizations);
        if (!Number.isFinite(total) || total > 99999999.99) throw new Error("El total del pedido excede el valor permitido.");
        const order = {
            pedido_id: orderId,
            cliente_id: clientId,
            fecha_registro: new Date().toISOString(),
            fecha_entrega: delivery,
            estado_pedido: "RECIBIDO",
            metodo_pago: payload.metodo_pago,
            total_pedido: total
        };

        const nextState = copy(latest);
        nextState.pedidos.push(order);
        Array.prototype.push.apply(nextState.detallesPedido, details);
        Array.prototype.push.apply(nextState.personalizaciones, customizations);
        try {
            if (localStorage.getItem(STORAGE_KEY) !== originalRaw) throw new Error("Los datos cambiaron en otra pestaña. Recarga la página e intenta guardar de nuevo.");
            localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
        } catch (error) {
            if (error.message.indexOf("Los datos cambiaron") === 0) throw error;
            throw new Error("No se pudo guardar el pedido en este navegador. No se guardaron cambios parciales.");
        }
        state = nextState;
        return copy(order);
    }

    function calculateSubtotal(quantity, unitPrice) {
        const cents = Math.round(Number(quantity) * Math.round(Number(unitPrice) * 100));
        return cents / 100;
    }

    function calculateTotal(details, customizations) {
        const detailsById = new Map(details.map(function (detail) { return [detail.detalle_id, detail]; }));
        const subtotalCents = details.reduce(function (sum, detail) { return sum + Math.round(Number(detail.subtotal) * 100); }, 0);
        const customizationCents = customizations.reduce(function (sum, customization) {
            return sum + (detailsById.has(customization.detalle_id) ? Math.round(Number(customization.costo_adicional) * 100) : 0);
        }, 0);
        return (subtotalCents + customizationCents) / 100;
    }

    function orderDetails(orderId) {
        const items = collection("detallesPedido").filter(function (detail) { return detail.pedido_id === orderId; });
        return copy(items.map(function (detail) {
            return Object.assign({}, detail, {
                producto: collection("productos").find(function (product) { return product.id === detail.producto_id; }) || null,
                personalizacion: collection("personalizaciones").find(function (customization) { return customization.detalle_id === detail.detalle_id; }) || null
            });
        }));
    }

    window.DemoData = {
        listClientes: function () { return list("clientes"); },
        saveCliente: function (record) { return save("clientes", record); },
        removeCliente: function (id) {
            if (collection("pedidos").some(function (order) { return order.cliente_id === id; })) {
                throw new Error("No se puede eliminar este cliente porque tiene pedidos asociados.");
            }
            remove("clientes", id);
        },
        listCategorias: function () { return list("categorias"); },
        saveCategoria: function (record) { return save("categorias", record); },
        removeCategoria: function (id) {
            if (collection("productos").some(function (product) { return product.categoria_id === id; })) {
                throw new Error("No se puede eliminar esta categoría porque tiene productos asociados.");
            }
            remove("categorias", id);
        },
        listProductos: function () { return list("productos"); },
        saveProducto: function (record) { return save("productos", record); },
        createId: createId,
        listPedidos: function () { return list("pedidos").sort(function (a, b) { return b.fecha_entrega.localeCompare(a.fecha_entrega); }); },
        getPedido: function (id) { return copy(collection("pedidos").find(function (order) { return order.pedido_id === id; }) || null); },
        getPedidoCliente: function (id) {
            const order = collection("pedidos").find(function (item) { return item.pedido_id === id; });
            return copy(order ? collection("clientes").find(function (client) { return client.id === order.cliente_id; }) || null : null);
        },
        getDetallesPedido: orderDetails,
        listPersonalizaciones: function () { return list("personalizaciones"); },
        calculateSubtotal: calculateSubtotal,
        calculateTotal: calculateTotal,
        createPedidoWithDetails: createPedidoWithDetails
    };
}());
