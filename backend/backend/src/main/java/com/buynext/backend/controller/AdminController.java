
package com.buynext.backend.controller;

import com.buynext.backend.entity.Order;
import com.buynext.backend.entity.Product;
import com.buynext.backend.repository.OrderRepository;
import com.buynext.backend.repository.ProductRepository;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
public class AdminController {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public AdminController(
            OrderRepository orderRepository,
            ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @GetMapping("/dashboard")
    public Map<String, Object> getDashboard() {

        List<Order> orders = orderRepository.findAll();

        long totalOrders = orders.size();
        long totalProducts = productRepository.count();

        BigDecimal totalRevenue = orders.stream()
                .map(Order::getTotalAmount)
                .filter(amount -> amount != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> dashboard = new HashMap<>();

        dashboard.put("totalOrders", totalOrders);
        dashboard.put("totalProducts", totalProducts);
        dashboard.put("totalRevenue", totalRevenue);
        dashboard.put("orders", orders);

        return dashboard;
    }

    @PutMapping("/orders/{id}/status")
    public Order updateOrderStatus(
            @PathVariable Long id,
            @RequestParam String status) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found!"));

        order.setStatus(status);

        return orderRepository.save(order);
    }
}
