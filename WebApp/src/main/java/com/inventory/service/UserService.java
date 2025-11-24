package com.inventory.service;

import com.inventory.exception.ResourceNotFoundException;
import com.inventory.model.Role;
import com.inventory.model.User;
import com.inventory.repository.RoleRepository;
import com.inventory.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with username: " + username));
    }

    public void deleteUser(Long id) {
        User user = getUserById(id);
        userRepository.delete(user);
    }

    /**
     * Update user's roles
     * @param userId User ID
     * @param roleNames Set of role names (e.g., "ROLE_ADMIN", "ROLE_MANAGER", "ROLE_USER")
     * @return Updated user
     */
    @Transactional
    public User updateUserRoles(Long userId, Set<String> roleNames) {
        User user = getUserById(userId);

        Set<Role> roles = new HashSet<>();
        for (String roleName : roleNames) {
            try {
                Role.RoleName roleEnum = Role.RoleName.valueOf(roleName);
                Role role = roleRepository.findByName(roleEnum)
                        .orElseThrow(() -> new ResourceNotFoundException("Role not found: " + roleName));
                roles.add(role);
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid role name: " + roleName);
            }
        }

        user.setRoles(roles);
        return userRepository.save(user);
    }

    /**
     * Promote a user to admin
     * @param userId User ID
     * @return Updated user
     */
    @Transactional
    public User promoteToAdmin(Long userId) {
        User user = getUserById(userId);

        Role adminRole = roleRepository.findByName(Role.RoleName.ROLE_ADMIN)
                .orElseThrow(() -> new ResourceNotFoundException("Admin role not found"));

        Set<Role> roles = new HashSet<>(user.getRoles());
        roles.add(adminRole);
        user.setRoles(roles);

        return userRepository.save(user);
    }

    /**
     * Promote a user to manager
     * @param userId User ID
     * @return Updated user
     */
    @Transactional
    public User promoteToManager(Long userId) {
        User user = getUserById(userId);

        Role managerRole = roleRepository.findByName(Role.RoleName.ROLE_MANAGER)
                .orElseThrow(() -> new ResourceNotFoundException("Manager role not found"));

        Set<Role> roles = new HashSet<>(user.getRoles());
        roles.add(managerRole);
        user.setRoles(roles);

        return userRepository.save(user);
    }
}
