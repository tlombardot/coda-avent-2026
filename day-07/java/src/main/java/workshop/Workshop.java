package workshop;

import workshop.event.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import static java.time.LocalDateTime.now;
import static workshop.TimeFormatter.c;

public class Workshop {
    private final List<WorkshopEvent> events = new ArrayList<>();
    private final Timer time;

    public Workshop(Timer time) {
        this.time = time;
    }

    public void login(String elf) {
        events.add(new LoginEvent(time.now(), elf));
    }

    public void logout(String elf) {
        events.add(new LogoutEvent(time.now(), elf));
    }

    public void assemble(String elf, int quantity, String toy) {
        events.add(new AssemblyEvent(time.now(), elf, quantity, toy));
    }

    public void packageToys(String elf, int quantity, String toy) {
        events.add(new PackagingEvent(time.now(), elf, quantity, toy));
    }

    public void repair(String elf, String object) {
        events.add(new RepairEvent(time.now(), elf, object));
    }

    public List<WorkshopEvent> events() {
        return Collections.unmodifiableList(events);
    }
}
