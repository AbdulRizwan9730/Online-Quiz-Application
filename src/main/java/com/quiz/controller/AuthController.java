package com.quiz.controller;

import com.quiz.dto.LoginRequest;
import com.quiz.dto.LoginResponse;
import com.quiz.entity.Admin;
import com.quiz.security.JwtUtil;
import com.quiz.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private AdminService adminService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateAdmin(@Valid @RequestBody LoginRequest loginRequest) {
        System.out.println("Login attempt for username: " + loginRequest.getUsername());
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
            );
            System.out.println("Authentication successful for: " + loginRequest.getUsername());
        } catch (BadCredentialsException e) {
            System.out.println("Authentication failed for: " + loginRequest.getUsername() + " - " + e.getMessage());
            return ResponseEntity.status(401).body("Invalid credentials");
        }

        final UserDetails userDetails = adminService.loadUserByUsername(loginRequest.getUsername());
        final String jwt = jwtUtil.generateToken(userDetails);
        
        Admin admin = adminService.findByUsername(loginRequest.getUsername()).orElse(null);
        if (admin != null) {
            return ResponseEntity.ok(new LoginResponse(jwt, admin.getId(), admin.getUsername(), 
                                                     admin.getEmail(), admin.getFullName()));
        }
        
        return ResponseEntity.badRequest().body("Admin not found");
    }

    @RequestMapping(value = "/login", method = RequestMethod.OPTIONS)
    public ResponseEntity<?> handleLoginOptions() {
        return ResponseEntity.ok().build();
    }

    @GetMapping("/test")
    public ResponseEntity<?> testDatabase() {
        try {
            long adminCount = adminService.countAdmins();
            return ResponseEntity.ok("Database connected. Admin count: " + adminCount);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Database error: " + e.getMessage());
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerAdmin(@Valid @RequestBody Admin admin) {
        try {
            Admin savedAdmin = adminService.createAdmin(admin);
            return ResponseEntity.ok("Admin registered successfully with username: " + savedAdmin.getUsername());
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader("Authorization") String token) {
        try {
            String jwt = token.substring(7); // Remove "Bearer " prefix
            if (jwtUtil.validateToken(jwt)) {
                String username = jwtUtil.extractUsername(jwt);
                Admin admin = adminService.findByUsername(username).orElse(null);
                if (admin != null) {
                    return ResponseEntity.ok(new LoginResponse(jwt, admin.getId(), admin.getUsername(), 
                                                             admin.getEmail(), admin.getFullName()));
                }
            }
            return ResponseEntity.status(401).body("Admin not found");
        } catch (Exception e) {
            return ResponseEntity.status(401).body("Authentication failed");
        }
    }
}
