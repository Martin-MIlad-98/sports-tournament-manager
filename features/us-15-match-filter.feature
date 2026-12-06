@match-filter @us-15
Feature: US-15 View upcoming and past matches
  As a spectator, I want to filter matches by played and upcoming
  so that I can find what I care about quickly.

  Background:
    Given a filter tournament with the teams "Alpha, Bravo, Charlie, Delta"
    And the filter tournament fixtures are generated
    And the first filter match ended 3 - 1

  Scenario: Played matches show the final score
    When the spectator shows the "played" matches
    Then the spectator sees 1 match
    And every match shown has a final score

  Scenario: Upcoming matches show only the two team names
    When the spectator shows the "upcoming" matches
    Then the spectator sees 5 matches
    And every match shown has only the two team names

  Scenario: The spectator can switch back to all matches
    When the spectator shows the "all" matches
    Then the spectator sees 6 matches

  Scenario: An unknown filter is refused
    When the spectator shows the "finished" matches
    Then the filter is refused with the message "Show must be all, upcoming or played."
