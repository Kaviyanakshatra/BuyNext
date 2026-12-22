
package com.buynext.backend.service;

import com.buynext.backend.entity.User;
import com.buynext.backend.repository.UserRepository;
import com.buynext.backend.dto.ProfileUpdateRequest;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    public User registerUser(User user) {

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already registered!");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));

        return userRepository.save(user);
    }

    public User loginUser(String email, String password) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Email not registered!")
                );

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid password!");
        }

        return user;
    }

    // Get customer profile
    public User getProfile(Long userId) {

        return userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found!")
                );
    }

    // Update customer profile
    public User updateProfile(Long userId, ProfileUpdateRequest request) {

        User user = getProfile(userId);

        if (request.getName() == null ||
                request.getName().trim().isEmpty()) {
            throw new RuntimeException("Name cannot be empty!");
        }

        if (request.getPhone() == null ||
                !request.getPhone().matches("\\d{10}")) {
            throw new RuntimeException("Phone number must contain exactly 10 digits!");
        }

        user.setName(request.getName().trim());
        user.setPhone(request.getPhone());

        return userRepository.save(user);
    }
}
