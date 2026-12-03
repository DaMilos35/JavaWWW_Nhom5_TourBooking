package vn.dulichviet.tourbooking.config;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import vn.dulichviet.tourbooking.entity.User;

import java.util.Collection;
import java.util.List;
import java.util.Objects;

public class CustomUserDetails implements UserDetails {
    private final User user;

    public CustomUserDetails(User user) {
        this.user = user;
    }

    public User getUser() {
        return user;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        String role = user.getRole() != null ? user.getRole().trim() : "CUSTOMER";
        String auth = role.startsWith("ROLE_") ? role : "ROLE_" + role;
        return List.of(new SimpleGrantedAuthority(auth));
    }

    @Override
    public String getPassword() {
        return user.getPassword();
    }

    @Override
    public String getUsername() {
        return user.getUsername();
    }

    @Override
    public boolean isEnabled() {
        return Boolean.TRUE.equals(user.getActive());
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof CustomUserDetails other)) return false;
        String u1 = user != null && user.getUsername() != null ? user.getUsername().toLowerCase() : null;
        String u2 = other.user != null && other.user.getUsername() != null ? other.user.getUsername().toLowerCase() : null;
        return Objects.equals(u1, u2);
    }

    @Override
    public int hashCode() {
        String u = user != null && user.getUsername() != null ? user.getUsername().toLowerCase() : null;
        return Objects.hashCode(u);
    }
}
