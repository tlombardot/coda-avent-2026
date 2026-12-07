package workshop.event;

import java.time.LocalDateTime;

public sealed interface WorkshopEvent permits LoginEvent, LogoutEvent, AssemblyEvent, PackagingEvent, RepairEvent {
    LocalDateTime timestamp();

    String elf();
}
