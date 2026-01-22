# Front-end E-commerce (React + MUI)

Este front consume el **API Gateway** y usa el **KeycloakAdapter** para login.
- Front: http://localhost:5173
- Gateway: http://localhost:8080
- Eureka: http://localhost:8761
- KeycloakAdapter: http://localhost:8088
- Keycloak: http://localhost:8091

## 1) Instalar dependencias
```bash
cd frontend-ecommerce
npm install
```

## 2) Ejecutar
```bash
npm run dev
```

## 3) Login
En la pantalla de login usa un usuario creado en Keycloak (realm: `ecommerce`).
Por defecto en este repo hay un realm de ejemplo (ver carpeta `keycloak/` en la raíz del ZIP).

> Tip: si todo está levantado, el front llama a:
- `POST /api/security/loginPrueba`
- `GET /api/v1/products`
- `GET /api/v1/customers`
- `GET /api/v1/orders`

## 4) Estructura (arquitectura limpia)
- `src/services`: Axios + consumo de API
- `src/hooks`: hooks personalizados (useProducts/useCustomers/useOrders)
- `src/components`: layout, loader, manejo de errores, protected route
- `src/views`: pantallas por módulo (Product, Customer, Order)
