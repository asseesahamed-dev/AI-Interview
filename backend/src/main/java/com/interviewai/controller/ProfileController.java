package com.interviewai.controller;

import com.interviewai.entity.User;
import com.interviewai.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProfileController {

    private final UserService userService;
    private static final Long DEFAULT_USER_ID = 1L;

    @GetMapping
    public ResponseEntity<User> getProfile() {
        return ResponseEntity.ok(userService.getProfile(DEFAULT_USER_ID));
    }

    @PutMapping
    public ResponseEntity<User> updateProfile(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        String targetRole = body.get("targetRole");
        String bio = body.get("bio");
        User updated = userService.updateProfile(DEFAULT_USER_ID, name, targetRole, bio);
        return ResponseEntity.ok(updated);
    }
}
