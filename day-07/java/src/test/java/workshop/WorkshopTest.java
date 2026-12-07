package workshop;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.time.Clock;

import workshop.event.WorkshopEvent;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.Instant;
import java.time.LocalDateTime;

import static java.time.LocalDateTime.now;
import static org.assertj.core.api.Assertions.assertThat;

class WorkshopTest {
    private static final String TIKO = "Tiko";
    private static final String LUMA = "Luma";
    private static final String BRUM = "Brum";

    private Workshop workshop;

    @BeforeEach
    void setUp() {
        this.workshop = new Workshop(Clock.fixed(Instant.parse("2026-12-07T10:00:00Z"), java.time.ZoneId.systemDefault()));
    }

    @Test
    void timeline_should_be_correct_time() {
        

        workshop.login(TIKO);
        workshop.assemble(TIKO, 1, "train");
        workshop.login(LUMA);
        workshop.packageToys(LUMA, 3, "poupées");
        workshop.login(BRUM);
        workshop.repair(BRUM, "traîneau");
        workshop.logout(TIKO);

        var verify = workshop.events().stream().map(WorkshopEvent::timestamp).toList();
        verify.forEach(timestamp -> assertThat(timestamp).isAfter("2026-12-07T10:00:00"));
    }

    @Test
    void timeline_should_be_readable_for_humans() {
        workshop.login(TIKO);
        workshop.assemble(TIKO, 1, "train");
        workshop.logout(TIKO);

        var lines = workshop.events()
                .stream()
                .map(Object::toString)
                .toList();

        assertTrue(lines.get(0).contains("Tiko s’est connecté"));
        assertTrue(lines.get(1).contains("Tiko a assemblé 1 train"));
        assertTrue(lines.get(2).contains("Tiko s’est déconnecté"));
    }
}
