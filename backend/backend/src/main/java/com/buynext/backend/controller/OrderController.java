
package com.buynext.backend.controller;

import com.buynext.backend.dto.PlaceOrderRequest;
import com.buynext.backend.entity.Order;
import com.buynext.backend.service.OrderService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowCredentials = "true"
)
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    private Long getCustomerId(HttpServletRequest request) {

        HttpSession session = request.getSession(false);

        if (session == null) {
            return null;
        }

        Object userId = session.getAttribute("CUSTOMER_USER_ID");

        if (userId instanceof Long) {
            return (Long) userId;
        }

        return null;
    }

    @PostMapping
    public ResponseEntity<?> placeOrder(
            @RequestBody PlaceOrderRequest orderRequest,
            HttpServletRequest request) {

        Long userId = getCustomerId(request);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login to place an order!");
        }

        try {
            Order savedOrder =
                    orderService.placeOrder(orderRequest, userId);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(savedOrder);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    @GetMapping
    public ResponseEntity<?> getMyOrders(
            HttpServletRequest request) {

        Long userId = getCustomerId(request);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login to view your orders!");
        }

        List<Order> orders =
                orderService.getOrdersByUserId(userId);

        return ResponseEntity.ok(orders);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOrderById(
            @PathVariable Long id,
            HttpServletRequest request) {

        Long userId = getCustomerId(request);

        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Please login first!");
        }

        try {
            Order order =
                    orderService.getOrderByIdForUser(id, userId);

            return ResponseEntity.ok(order);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }
}
