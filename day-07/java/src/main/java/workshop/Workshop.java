package workshop;

import workshop.event.*;
import java.time.Clock;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import static java.time.LocalDateTime.now;


public class Workshop {
    private final List<WorkshopEvent> events = new ArrayList<>();
    private final TimeFormatter timeFormatter;

    public Workshop(Clock timestamp) {
        this.timeFormatter = new TimeFormatter(timestamp);
    }
    

    public void login(String elf) {
        events.add(new LoginEvent(now(timeFormatter.getClock()), elf));
    }

    public void logout(String elf) {
        events.add(new LogoutEvent(now(timeFormatter.getClock()), elf));
    }

    public void assemble(String elf, int quantity, String toy) {
        events.add(new AssemblyEvent(now(timeFormatter.getClock()), elf, quantity, toy));
    }

    public void packageToys(String elf, int quantity, String toy) {
        events.add(new PackagingEvent(now(timeFormatter.getClock()), elf, quantity, toy));
    }

    public void repair(String elf, String object) {
        events.add(new RepairEvent(now(timeFormatter.getClock()), elf, object));
    }

    public List<WorkshopEvent> events() {
        return Collections.unmodifiableList(events);
    }
}
