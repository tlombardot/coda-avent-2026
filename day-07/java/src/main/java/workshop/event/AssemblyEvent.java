package workshop.event;

import java.time.LocalDateTime;

import static workshop.TimeFormatter.formatTime;

public record AssemblyEvent(
        LocalDateTime timestamp,
        String elf,
        int quantity,
        String toy
) implements WorkshopEvent {

    @Override
    public String toString() {
        return "[" + formatTime(timestamp) + "] "
                + elf + " a assemblé "
                + quantity + " " + toy;
    }
}
