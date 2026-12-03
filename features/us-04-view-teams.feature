@teams-overview @us-04
Feature: US-04 View registered teams
  As an organiser, I want to see all registered teams and their players
  so that I can check the tournament is ready.

  Scenario: The overview says when no team is registered yet
    Given no team has been registered for the overview
    When the organiser opens the teams overview
    Then the overview shows no teams

  Scenario: Each team shows its number of players and its squad
    Given these teams and players are in the overview data:
      | team               | player        | shirt |
      | Engineering Eagles | Test Player A | 7     |
      | Engineering Eagles | Test Player B | 10    |
      | Business Bulls     |               |       |
    When the organiser opens the teams overview
    Then the overview lists these teams:
      | team               | players |
      | Engineering Eagles | 2       |
      | Business Bulls     | 0       |
    And opening "Engineering Eagles" shows the shirt numbers "7, 10"
