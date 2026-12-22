
package com.buynext.backend.service;

import com.buynext.backend.dto.OrderItemRequest;
import com.buynext.backend.dto.PlaceOrderRequest;
import com.buynext.backend.entity.Order;
import com.buynext.backend.entity.OrderItem;
import com.buynext.backend.entity.Product;
import com.buynext.backend.entity.User;
import com.buynext.backend.repository.OrderRepository;
import com.buynext.backend.repository.ProductRepository;
import com.buynext.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public OrderService(
            OrderRepository orderRepository,
            UserRepository userRepository,
            ProductRepository productRepository) {

        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public Order placeOrder(PlaceOrderRequest request, Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found!"));

        if (request.getCustomerName() == null ||
                request.getCustomerName().isBlank() ||
                request.getEmail() == null ||
                request.getEmail().isBlank() ||
                request.getPhone() == null ||
                request.getPhone().isBlank() ||
                request.getAddress() == null ||
                request.getAddress().isBlank()) {
            throw new RuntimeException("Please fill all customer details!");
        }

        List<OrderItemRequest> requestedItems = request.getItems();

        if (requestedItems == null || requestedItems.isEmpty()) {
            throw new RuntimeException("Your cart is empty!");
        }

        Order order = new Order();
        order.setCustomerName(request.getCustomerName());
        order.setEmail(request.getEmail());
        order.setPhone(request.getPhone());
        order.setAddress(request.getAddress());
        order.setUser(user);

        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemRequest itemRequest : requestedItems) {

            if (itemRequest.getProductId() == null ||
                    itemRequest.getQuantity() == null ||
                    itemRequest.getQuantity() <= 0) {
                throw new RuntimeException("Invalid product or quantity!");
            }

            Product product = productRepository
                    .findById(itemRequest.getProductId())
                    .orElseThrow(() ->
                            new RuntimeException("Product not found!"));

            if (product.getPrice() == null ||
                    product.getPrice() < 0) {
                throw new RuntimeException("Invalid product price!");
            }

            BigDecimal unitPrice = BigDecimal
                    .valueOf(product.getPrice())
                    .setScale(2, RoundingMode.HALF_UP);

            BigDecimal subtotal = unitPrice.multiply(
                    BigDecimal.valueOf(itemRequest.getQuantity()));

            total = total.add(subtotal);

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setQuantity(itemRequest.getQuantity());
            orderItem.setPrice(unitPrice);

            order.getItems().add(orderItem);
        }

        order.setTotalAmount(total.setScale(2, RoundingMode.HALF_UP));

        return orderRepository.save(order);
    }

    public List<Order> getOrdersByUserId(Long userId) {
        return orderRepository
                .findByUserIdOrderByCreatedAtDesc(userId);
    }

    public Order getOrderByIdForUser(Long id, Long userId) {

        Order order = orderRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Order not found!"));

        if (order.getUser() == null ||
                !order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Order not found!");
        }

        return order;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Order not found!"));
    }
}
