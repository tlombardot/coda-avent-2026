package workshop;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import static java.lang.System.lineSeparator;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDateTime;

import org.approvaltests.Approvals;

class WorkshopTest {
    private static final String TIKO = "Tiko";
    private static final String LUMA = "Luma";
    private static final String BRUM = "Brum";

    private Workshop workshop;

    @BeforeEach
    void setUp() {
        this.workshop = new Workshop(new FakeTimer(LocalDateTime.of(2026,12,7,7,45,37)));
    }

    @Test
    void timeline_should_contain_all_business_events() {
        workshop.login(TIKO);
        workshop.assemble(TIKO, 1, "train");
        workshop.login(LUMA);
        workshop.packageToys(LUMA, 3, "poupées");
        workshop.login(BRUM);
        workshop.repair(BRUM, "traîneau");
        workshop.logout(TIKO);

        assertEquals(7, workshop.events().size());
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

    @Test
    void timeline_should_be_time_correct() throws InterruptedException{
        workshop.login(LUMA);
        Thread.sleep(1000);
        workshop.repair(BRUM, "traîneau");
        workshop.login(TIKO);
        Thread.sleep(1000);
        workshop.assemble(TIKO, 1, "train");
        workshop.logout(TIKO);

        Approvals.verify(formatedEvent());

    }

    private String formatedEvent() {
        return String.join(
            lineSeparator(),
            workshop.events()
                    .stream()
                    .map(Object::toString)
                    .toList()
            );
    }
}
