package workshop;

import static java.lang.System.out;

public class System {
    private static final String TIKO = "Tiko";
    private static final String LUMA = "Luma";
    private static final String BRUM = "Brum";

    public static void main() throws InterruptedException {
        var workshop = new Workshop(java.time.Clock.systemDefaultZone());

        workshop.login(LUMA);
        // Simule le temps de réparation éclair des lutins
        Thread.sleep(1000);
        workshop.repair(BRUM, "traîneau");
        workshop.login(TIKO);
        Thread.sleep(1000);
        workshop.assemble(TIKO, 1, "train");
        workshop.logout(TIKO);

        workshop.events().forEach(out::println);
    }
}
